type Customer = {
    name?: string;
    email?: string;
};

export type Order = {
    id: string | number;
    customer?: Customer;
    status?: string;
    total?: number;
    created_at?: string;
    // qualquer outro campo que venha do backend pode ser adicionado aqui
    [k: string]: unknown;
};