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