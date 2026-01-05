import { Employee } from "@/types/interfaces";

export const initialEmployees: Employee[] = [
  {
    id: '1',
    name: 'João Silva',
    email: 'joao.silva@empresa.com',
    role: 'Gerente de Marketing',
    department: 'Marketing',
    joinedDate: '2024-01-15'
  },
  {
    id: '2',
    name: 'Maria Santos',
    email: 'maria.santos@empresa.com',
    role: 'Designer',
    department: 'Criativo',
    joinedDate: '2024-03-20'
  },
  {
    id: '3',
    name: 'Pedro Costa',
    email: 'pedro.costa@empresa.com',
    role: 'Analista de Vendas',
    department: 'Vendas',
    joinedDate: '2024-06-10'
  }
];