import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, DollarSign, Pause, Play, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Campaign } from "../types";

interface CampaignListProps {
  campaigns: Campaign[];
  onUpdate: (id: string, updates: Partial<Campaign>) => void;
}

const statusLabels = {
  active: "Ativa",
  paused: "Pausada",
  completed: "Concluída",
};

const statusVariants = {
  active: "default" as const,
  paused: "secondary" as const,
  completed: "outline" as const,
};

export function CampaignList({ campaigns, onUpdate }: CampaignListProps) {
  const toggleStatus = (campaign: Campaign) => {
    const newStatus = campaign.status === "active" ? "paused" : "active";
    onUpdate(campaign.id, { status: newStatus });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gray-900">Campanhas de Marketing</h3>
          <p className="text-gray-600">Gerencie suas campanhas publicitárias</p>
        </div>
      </div>

      <div className="grid gap-4">
        {campaigns.map((campaign) => {
          const budgetPercent = (campaign.spent / campaign.budget) * 100;

          return (
            <Card key={campaign.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-gray-900">{campaign.name}</h4>
                      <Badge variant={statusVariants[campaign.status]}>
                        {statusLabels[campaign.status]}
                      </Badge>
                    </div>
                    <p className="text-gray-600">{campaign.description}</p>
                  </div>

                  {campaign.status !== "completed" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleStatus(campaign)}
                      className="gap-2"
                    >
                      {campaign.status === "active" ? (
                        <>
                          <Pause className="w-4 h-4" />
                          Pausar
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          Ativar
                        </>
                      )}
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(campaign.startDate).toLocaleDateString(
                          "pt-PT",
                        )}{" "}
                        -{" "}
                        {new Date(campaign.endDate).toLocaleDateString("pt-PT")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900">
                        {campaign.spent.toLocaleString("pt-PT")} kz /{" "}
                        {campaign.budget.toLocaleString("pt-PT")} kz
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          Orçamento utilizado
                        </span>
                        <span className="text-gray-900">
                          {budgetPercent.toFixed(1)}%
                        </span>
                      </div>
                      <Progress value={budgetPercent} className="" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-gray-600">
                      <TrendingUp className="w-4 h-4" />
                      <span>Canais de divulgação</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {campaign.channels.map((channel, idx) => (
                        <Badge key={idx} variant="secondary">
                          {channel}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {campaigns.length === 0 && (
        <Card className="p-12 text-center">
          <p className="text-gray-500">Nenhuma campanha criada ainda.</p>
        </Card>
      )}
    </div>
  );
}
