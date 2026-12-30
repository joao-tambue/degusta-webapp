type Customer = {
    id?: number;
    name?: string;
    email?: string;
    phone: string;
    is_active?: boolean;
};

export type OrderItem = {
    id: number;
    product: number | null;
    product_name: string;
    qty: number;
    price: number | string;
    extras?: { id: number; name: string; price: number | string; qty: number }[];
};

// order status
export enum OrderStatus {
  Pending = "pending",
  Accepted = "accepted",
  OnTheWay = "on_the_way",
  Delivered = "delivered",
  Rejected = "rejected",
}


export type Order = {
    id: string | number;
    customer?: Customer;
    status?: OrderStatus;
    total?: number | string;
    created_at?: string | number | undefined;
    accepted_at?: string | null;
    rejected_at?: string | null;
    sent_at?: string | null;
    delivered_at?: string | null;
    [k: string]: unknown;
    delivery_address: string;
    payment_method?: string;
    assigned_courier?: string | number | null;
    assigned_courier_name?: string | null;
    ticket?: { id: number; ticket_number: string; printed: boolean } | null;
    items?: OrderItem[];
};