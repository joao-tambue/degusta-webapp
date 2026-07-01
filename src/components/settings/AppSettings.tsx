import { useState } from 'react';
import { Card } from '../ui/card';
import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Button } from '../ui/button';
import { Save, Globe, DollarSign, Bell, Shield, AlertTriangle } from 'lucide-react';
import { notify } from "@/lib/notification";
import { initialConfig } from '@/config/initialConfig';

export function AppSettings() {
  const [config, setConfig] = useState(initialConfig);

  function update(updates: Partial<typeof config>) {
    setConfig((prev) => ({ ...prev, ...updates }));
  }

  const handleSave = () => {
    notify.success('Configurações salvas com sucesso!');
  };

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Gerencie as configurações gerais do sistema
      </p>

      <Card className="p-6 space-y-6">
        <div>
          <h4 className="text-gray-900 mb-4">Informações Gerais</h4>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="appName" className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Nome do Aplicativo
              </Label>
              <Input
                id="appName"
                value={config.appName}
                onChange={(e) => update({ appName: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency" className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Moeda
              </Label>
              <Select
                value={config.currency}
                onValueChange={(value) => update({ currency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EUR">Kwanza (Kz)</SelectItem>
                  <SelectItem value="BRL">Real (R$)</SelectItem>
                  <SelectItem value="USD">Dólar ($)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <div>
          <h4 className="text-gray-900 mb-4">Notificações e Segurança</h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Bell className="w-5 h-5 text-gray-600 mt-0.5" />
                <div>
                  <Label htmlFor="emailNotifications">Notificações por Email</Label>
                  <p className="text-sm text-gray-600">
                    Receba atualizações importantes por email
                  </p>
                </div>
              </div>
              <Switch
                id="emailNotifications"
                checked={config.emailNotifications}
                onCheckedChange={(checked) => update({ emailNotifications: checked })}
              />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-gray-600 mt-0.5" />
                <div>
                  <Label htmlFor="twoFactorAuth">Autenticação de Dois Fatores</Label>
                  <p className="text-sm text-gray-600">
                    Adicione uma camada extra de segurança à sua conta
                  </p>
                </div>
              </div>
              <Switch
                id="twoFactorAuth"
                checked={config.twoFactorAuth}
                onCheckedChange={(checked) => update({ twoFactorAuth: checked })}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-6">
        <div>
          <h4 className="text-gray-900 mb-4">Sistema</h4>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg border-orange-200 bg-orange-50">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <Label htmlFor="maintenanceMode" className="text-orange-900">
                    Modo de Manutenção
                  </Label>
                  <p className="text-sm text-orange-700">
                    Ativa o modo de manutenção e desativa o acesso ao sistema
                  </p>
                </div>
              </div>
              <Switch
                id="maintenanceMode"
                checked={config.maintenanceMode}
                onCheckedChange={(checked) => update({ maintenanceMode: checked })}
              />
            </div>
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2 bg-[#FF8901] hover:bg-[#e67700]">
          <Save className="w-4 h-4" />
          Salvar Configurações
        </Button>
      </div>
    </div>
  );
}
