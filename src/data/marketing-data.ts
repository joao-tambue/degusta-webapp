import { Campaign } from "../components/marketing/types";

export const initialCampaigns: Campaign[] = [
  {
    id: "1",
    name: "Campanha de Natal 2025",
    description: "Campanha promocional para o período natalino",
    budget: 50000,
    spent: 23500,
    startDate: "2025-12-01",
    endDate: "2025-12-25",
    status: "active",
    channels: ["Facebook", "Instagram", "Google Ads"],
  },
];
