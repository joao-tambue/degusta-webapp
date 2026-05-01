type Customer = {
    name?: string;
    email?: string;
    phone: string;
    is_active: boolean;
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
    total?: number;
    created_at?: string | number | undefined;
    [k: string]: unknown;
    delivery_address: string;
};