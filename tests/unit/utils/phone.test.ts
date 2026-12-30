import { formatPhone, parsePhone } from "@/utils/phone";

describe("phone", () => {
  it.each([
    ["923 456 748", "923456748"],
    ["+244 923 456 748", "923456748"],
    ["00244923456748", "923456748"],
    ["244", "244"],
    ["", ""],
  ])("keeps only the local digits of %p", (text, digits) => {
    expect(parsePhone(text)).toBe(digits);
  });

  it("groups the digits in threes", () => {
    expect(formatPhone("923456748")).toBe("923 456 748");
    expect(formatPhone("9234")).toBe("923 4");
    expect(formatPhone("923")).toBe("923");
  });
});
