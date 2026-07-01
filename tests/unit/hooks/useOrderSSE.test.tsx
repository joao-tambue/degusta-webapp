import { renderHook } from "@testing-library/react";
import { useOrderSSE } from "@/hooks/useOrderSSE";

const mockOnCreate = jest.fn();
const mockOnUpdate = jest.fn();

jest.mock("@/store/useAuthStore", () => ({
  useAuthStore: {
    getState: jest.fn(),
  },
}));

jest.mock("@/constants/api", () => ({
  BASE_URL: "http://test-api.com",
}));

const { useAuthStore } = jest.requireMock("@/store/useAuthStore");

class MockEventSource {
  static instances: MockEventSource[] = [];
  listeners: Record<string, ((e: { data: string }) => void)[]> = {};
  onerror: (() => void) | null = null;

  constructor(public url: string) {
    MockEventSource.instances.push(this);
  }

  addEventListener(event: string, handler: (e: { data: string }) => void) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(handler);
  }

  dispatchEvent(event: string, data: unknown) {
    const handlers = this.listeners[event] || [];
    const dataStr = typeof data === "string" ? data : JSON.stringify(data);
    handlers.forEach((h) => h({ data: dataStr }));
  }

  close() {
    const idx = MockEventSource.instances.indexOf(this);
    if (idx >= 0) MockEventSource.instances.splice(idx, 1);
  }
}

Object.defineProperty(globalThis, "EventSource", {
  value: MockEventSource,
  writable: true,
});

beforeEach(() => {
  jest.clearAllMocks();
  MockEventSource.instances = [];
  useAuthStore.getState.mockReturnValue({ accessToken: "test-token" });
});

describe("useOrderSSE", () => {
  it("connects EventSource with token", () => {
    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    expect(MockEventSource.instances).toHaveLength(1);
    const es = MockEventSource.instances[0];
    expect(es.url).toBe("http://test-api.com/sse/notifications/?token=test-token");
  });

  it("does not connect if no token", () => {
    useAuthStore.getState.mockReturnValue({ accessToken: null });

    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    expect(MockEventSource.instances).toHaveLength(0);
  });

  it("calls onCreate on order_created event", () => {
    const mockOrder = { id: 1, status: "pending" };

    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    const es = MockEventSource.instances[0];
    es.dispatchEvent("order_created", { order: mockOrder });

    expect(mockOnCreate).toHaveBeenCalledWith(mockOrder);
  });

  it("calls onUpdate on order_updated event", () => {
    const mockOrder = { id: 1, status: "accepted" };

    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    const es = MockEventSource.instances[0];
    es.dispatchEvent("order_updated", { order: mockOrder });

    expect(mockOnUpdate).toHaveBeenCalledWith(mockOrder);
  });

  it("does not crash on malformed order_created event", () => {
    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    const es = MockEventSource.instances[0];
    es.dispatchEvent("order_created", "{invalid json}");

    expect(mockOnCreate).not.toHaveBeenCalled();
  });

  it("does not crash on malformed order_updated event", () => {
    renderHook(() => useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }));

    const es = MockEventSource.instances[0];
    es.dispatchEvent("order_updated", "{invalid json}");

    expect(mockOnUpdate).not.toHaveBeenCalled();
  });

  it("closes EventSource on unmount", () => {
    const closeSpy = jest.spyOn(MockEventSource.prototype, "close");

    const { unmount } = renderHook(() =>
      useOrderSSE({ onCreate: mockOnCreate, onUpdate: mockOnUpdate }),
    );

    expect(MockEventSource.instances).toHaveLength(1);

    unmount();

    expect(closeSpy).toHaveBeenCalled();
    expect(MockEventSource.instances).toHaveLength(0);
  });

  it("reconnects when handlers change", () => {
    const { rerender } = renderHook(
      ({ onCreate, onUpdate }: { onCreate: jest.Mock; onUpdate: jest.Mock }) =>
        useOrderSSE({ onCreate, onUpdate }),
      {
        initialProps: { onCreate: mockOnCreate, onUpdate: mockOnUpdate },
      },
    );

    expect(MockEventSource.instances).toHaveLength(1);

    const newOnCreate = jest.fn();
    const newOnUpdate = jest.fn();

    rerender({ onCreate: newOnCreate, onUpdate: newOnUpdate });

    expect(MockEventSource.instances).toHaveLength(1);
  });
});
