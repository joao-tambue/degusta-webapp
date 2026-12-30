import { fireEvent, render, screen } from "@testing-library/react";
import {
  BottomNav,
  ChoiceRow,
  CouponRow,
  CourierRow,
  DishRow,
  ExtraRow,
  KitchenTicket,
  type NavItem,
  NoticeRow,
  OrderCard,
  OrderRow,
  PanelSidebar,
  PanelToast,
  PersonCard,
  PromotionCard,
  SettingRow,
} from "@/components/painel";

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const noButton = (name: string | RegExp) =>
  expect(screen.queryByRole("button", { name })).not.toBeInTheDocument();

const nav: NavItem[] = [
  { label: "Início", icon: "inicio", href: "/dashboard" },
  { label: "Pedidos", icon: "pedidos", href: "/dashboard/orders", count: 3 },
];

describe("navegação", () => {
  it("marca a área aberta na barra lateral e deixa sair", () => {
    const onLogout = jest.fn();
    const onProfile = jest.fn();
    render(
      <PanelSidebar
        items={nav}
        activeHref="/dashboard/orders"
        user={{ name: "Carla Neto", role: "Acesso total" }}
        onProfile={onProfile}
        onLogout={onLogout}
      />,
    );
    expect(screen.getByRole("link", { name: /Pedidos/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Início" })).not.toHaveAttribute(
      "aria-current",
    );
    fireEvent.click(button("Sair"));
    expect(onLogout).toHaveBeenCalledTimes(1);
    fireEvent.click(button("Os meus dados, Carla Neto"));
    expect(onProfile).toHaveBeenCalledTimes(1);
  });

  it("diz o nome e a contagem das áreas que só mostram o ícone", () => {
    render(<BottomNav items={nav} activeHref="/dashboard" />);
    expect(screen.getByRole("link", { name: "Pedidos, 3" })).toHaveAttribute(
      "href",
      "/dashboard/orders",
    );
  });
});

describe("pedidos", () => {
  const onAdvance = jest.fn();
  const onReject = jest.fn();
  const onView = jest.fn();
  const order = {
    number: 1043,
    customer: "Paulo Sebastião",
    address: "Rua 12",
    total: "9500.00",
    onAdvance,
    onReject,
  };
  const row = { ...order, date: "Hoje, 13:05", phone: "923 111 222", onView };
  const card = { ...order, time: "há 2 min", items: "1 × Pizza" };

  it("aceita ou rejeita o pedido pendente", () => {
    render(<OrderRow {...row} status="pending" />);
    fireEvent.click(button("Aceitar"));
    fireEvent.click(button("Rejeitar pedido 1043"));
    expect(onAdvance).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(screen.getByText("9.500 Kz")).toBeInTheDocument();
  });

  it.each([
    ["accepted", "Enviar"],
    ["on_the_way", "Entregue"],
  ])("mostra só a ação seguinte em %s", (status, action) => {
    render(<OrderRow {...row} status={status} />);
    fireEvent.click(button(action));
    expect(onAdvance).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it.each(["delivered", "rejected", "canceled"])(
    "deixa apenas ver o pedido em %s",
    (status) => {
      render(<OrderRow {...row} status={status} />);
      fireEvent.click(button("Ver"));
      expect(onView).toHaveBeenCalledTimes(1);
      expect(screen.getAllByRole("button")).toHaveLength(1);
    },
  );

  it("não deixa carregar duas vezes enquanto grava", () => {
    render(<OrderCard {...card} status="pending" busy />);
    screen.getAllByRole("button").forEach((b) => expect(b).toBeDisabled());
  });

  it("troca a morada pelo estafeta depois de enviado", () => {
    render(<OrderCard {...card} status="on_the_way" courier="Mateus João" />);
    expect(screen.getByText("Mateus João")).toBeInTheDocument();
    expect(screen.queryByText("Rua 12")).not.toBeInTheDocument();
  });

  it("não tem ação no cartão entregue", () => {
    render(<OrderCard {...card} status="delivered" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("talão da cozinha", () => {
  const onPrint = jest.fn();
  const onMarkPrinted = jest.fn();
  const ticket = {
    order: 1041,
    ticket: 318,
    time: "12:15",
    items: [{ name: "Pizza", quantity: 2 }],
    customer: "Rita Domingos",
    onPrint,
    onMarkPrinted,
  };

  it("imprime ou marca como impresso", () => {
    render(<KitchenTicket {...ticket} printed={false} />);
    fireEvent.click(button("Imprimir"));
    fireEvent.click(button("Marcar como impresso"));
    expect(onPrint).toHaveBeenCalledTimes(1);
    expect(onMarkPrinted).toHaveBeenCalledTimes(1);
    expect(screen.getByText("2 × Pizza")).toBeInTheDocument();
  });

  it("depois de impresso só deixa imprimir de novo", () => {
    render(<KitchenTicket {...ticket} printed />);
    expect(screen.getByText("Impresso")).toBeInTheDocument();
    noButton("Marcar como impresso");
    fireEvent.click(button("Imprimir de novo"));
    expect(onPrint).toHaveBeenCalledTimes(1);
  });
});

describe("listas", () => {
  const onEdit = jest.fn();
  const onDelete = jest.fn();
  const edit = { onEdit, onDelete };

  it("avisa do stock baixo e separa editar de remover", () => {
    const dish = {
      name: "Cacusso",
      description: "Com mandioca",
      category: "Grelhados",
      price: 6500,
      ...edit,
    };
    const { rerender } = render(<DishRow {...dish} stock={24} />);
    expect(screen.queryByText("Quase a acabar")).not.toBeInTheDocument();
    rerender(<DishRow {...dish} stock={3} stockWarning="Quase a acabar" />);
    expect(screen.getByText("Quase a acabar")).toBeInTheDocument();
    fireEvent.click(button("Editar Cacusso"));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).not.toHaveBeenCalled();
    fireEvent.click(button("Remover Cacusso"));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("mostra o cupão expirado em vez de público", () => {
    const onCopy = jest.fn();
    const coupon = {
      code: "BRASA10",
      discountPercent: "10.00",
      uses: 42,
      maxUses: 100,
      validity: "Até 4 de janeiro",
      isPublic: true,
      onCopy,
      ...edit,
    };
    const { rerender } = render(<CouponRow {...coupon} />);
    expect(screen.getByText("Público")).toBeInTheDocument();
    expect(screen.getByText("42 de 100 usos")).toBeInTheDocument();
    fireEvent.click(button("Copiar BRASA10"));
    expect(onCopy).toHaveBeenCalledTimes(1);
    rerender(<CouponRow {...coupon} ended="Expirado" />);
    expect(screen.getByText("Expirado")).toBeInTheDocument();
    expect(screen.queryByText("Público")).not.toBeInTheDocument();
  });

  it("só mostra os pedidos na rua quando os há", () => {
    const courier = { name: "Mateus", phone: "924", plate: "LD-12", ...edit };
    const { rerender } = render(<CourierRow {...courier} />);
    expect(screen.queryByText(/na rua/)).not.toBeInTheDocument();
    rerender(<CourierRow {...courier} activeOrders={2} />);
    expect(screen.getByText("2 pedidos na rua")).toBeInTheDocument();
  });

  it("liga e desliga um extra", () => {
    const onAvailableChange = jest.fn();
    render(
      <ExtraRow
        name="Camarão extra"
        price={800}
        available
        onAvailableChange={onAvailableChange}
        {...edit}
      />,
    );
    expect(screen.getByText("+ 800 Kz")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("switch", { name: "Camarão extra disponível" }),
    );
    expect(onAvailableChange).toHaveBeenCalledWith(false);
  });
});

describe("cartões e avisos", () => {
  it("só deixa desativar a promoção ativa", () => {
    const onToggle = jest.fn();
    const promotion = {
      title: "Fim de semana",
      dates: "27 de dezembro a 4 de janeiro",
      discountPercent: "10.00",
      onPickDishes: jest.fn(),
      onEdit: jest.fn(),
      onDelete: jest.fn(),
      onToggle,
    };
    const { rerender } = render(<PromotionCard {...promotion} status="active" />);
    expect(screen.getByText("−10%")).toBeInTheDocument();
    fireEvent.click(button("Desativar Fim de semana"));
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(<PromotionCard {...promotion} status="ended" onToggle={undefined} />);
    expect(screen.getByText("Terminada")).toBeInTheDocument();
    noButton("Desativar Fim de semana");
  });

  it("diz se a pessoa tem acesso", () => {
    render(
      <PersonCard
        name="Marta Joaquim"
        email="marta@example.com"
        hasAccess={false}
        onDelete={jest.fn()}
      />,
    );
    expect(screen.getByText("Sem acesso")).toBeInTheDocument();
    expect(screen.getByText("MJ")).toBeInTheDocument();
  });

  it("dá nome e descrição ao interruptor da definição", () => {
    const onCheckedChange = jest.fn();
    render(
      <SettingRow
        title="Avisos por email"
        description="Recebes um email."
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );
    const toggle = screen.getByRole("switch", { name: "Avisos por email" });
    expect(toggle).toHaveAccessibleDescription("Recebes um email.");
    fireEvent.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("escolhe o prato ao carregar em qualquer parte da linha", () => {
    const onCheckedChange = jest.fn();
    render(
      <ChoiceRow
        name="Frango na brasa"
        value="4.800 Kz"
        leading={null}
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );
    fireEvent.click(screen.getByText("Frango na brasa"));
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("só o pedido novo tem botão na notificação", () => {
    const onView = jest.fn();
    const { rerender } = render(
      <PanelToast type="order" title="Pedido novo" onView={onView} />,
    );
    fireEvent.click(button("Ver"));
    expect(onView).toHaveBeenCalledTimes(1);
    rerender(<PanelToast type="error" title="Não gravou" onView={onView} />);
    noButton("Ver");
    expect(screen.getByRole("alert")).toHaveTextContent("Não gravou");
  });

  it("marca o aviso por ler", () => {
    const notice = {
      icon: "pedidos" as const,
      title: "Pedido novo",
      text: "Paulo",
      time: "13:05",
      onOpen: jest.fn(),
    };
    const { rerender } = render(<NoticeRow {...notice} unread />);
    expect(screen.getByLabelText("Por ler")).toBeInTheDocument();
    rerender(<NoticeRow {...notice} unread={false} />);
    expect(screen.queryByLabelText("Por ler")).not.toBeInTheDocument();
  });
});
