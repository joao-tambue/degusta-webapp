import { ReactNode } from "react";

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  joinedDate: string;
  avatar?: string;
}

export interface AppConfig {
  appName: string;
  timezone: string;
  language: string;
  currency: string;
  emailNotifications: boolean;
  twoFactorAuth: boolean;
  maintenanceMode: boolean;
}

export interface Customer {
  name: string;
  qty: string;
  date: string;
  receita: string;
  lucro: string;
  status: "Pending" | "Shipping" | "Refund" | "Completed";
}

export interface StatsCardProps {
  title: string;
  value: string | number;
  change: string;
  changeColor: string;
  chart: ReactNode;
}

export interface ModalProps {
  onClose: () => void;
}

export interface ModalPropsMotoboy {
  onClose: () => void;
  onSuccess?: () => void;
}

export interface MarketingPost {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'promotion' | 'announcement' | 'event';
  discount?: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'scheduled' | 'ended';
  imageUrl?: string;
  products?: string[];
}

export interface Campaign {
  id: string;
  name: string;
  description: string;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'paused' | 'completed';
  channels: string[];
}