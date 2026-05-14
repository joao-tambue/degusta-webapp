import { AppConfig } from "@/types/interfaces";

export const initialConfig: AppConfig = {
  appName: 'Painel Admin',
  timezone: 'Europe/Lisbon',
  language: 'pt-PT',
  currency: 'EUR',
  emailNotifications: true,
  twoFactorAuth: false,
  maintenanceMode: false
};