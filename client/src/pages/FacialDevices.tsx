import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, RefreshCw, AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function FacialDevices() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    brand: "controlid",
    model: "",
    ipAddress: "",
    port: "80",
    username: "",
    password: "",
    location: "",
  });

  const facialDevices = trpc.devices.facialDevices.list.useQuery();
  const healthCheck = trpc.devices.facialDevices.healthCheck.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success("Dispositivo está online e funcionando");
      } else {
        toast.error("Dispositivo offline ou inacessível");
      }
    },
    onError: (error) => {
      toast.error("Erro ao verificar saúde do dispositivo");
    },
  });

  const handleHealthCheck = (deviceId: number) => {
    healthCheck.mutate({ id: deviceId });
  };

  const handleAddDevice = () => {
    // TODO: Implement add device mutation
    toast.success("Dispositivo adicionado com sucesso");
    setIsDialogOpen(false);
    setFormData({
      name: "",
      brand: "controlid",
      model: "",
      ipAddress: "",
      port: "80",
      username: "",
      password: "",
      location: "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dispositivos Faciais</h1>
          <p className="text-muted-foreground mt-2">
            Gerencie seus dispositivos de reconhecimento facial
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Adicionar Dispositivo
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Adicionar Novo Dispositivo Facial</DialogTitle>
              <DialogDescription>
                Configure um novo dispositivo de reconhecimento facial
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Dispositivo</Label>
                <Input
                  id="name"
                  placeholder="Ex: Entrada Principal"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="brand">Marca</Label>
                  <Select value={formData.brand} onValueChange={(value) => setFormData({ ...formData, brand: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="controlid">ControlID</SelectItem>
                      <SelectItem value="hikvision">Hikvision</SelectItem>
                      <SelectItem value="intelbras">Intelbras</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="model">Modelo</Label>
                  <Input
                    id="model"
                    placeholder="Ex: FR-1000"
                    value={formData.model}
                    onChange={(e) =>
                      setFormData({ ...formData, model: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ipAddress">Endereço IP</Label>
                  <Input
                    id="ipAddress"
                    placeholder="192.168.1.100"
                    value={formData.ipAddress}
                    onChange={(e) =>
                      setFormData({ ...formData, ipAddress: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="port">Porta</Label>
                  <Input
                    id="port"
                    placeholder="80"
                    value={formData.port}
                    onChange={(e) =>
                      setFormData({ ...formData, port: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Usuário</Label>
                  <Input
                    id="username"
                    placeholder="admin"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Localização</Label>
                <Input
                  id="location"
                  placeholder="Ex: Prédio A, Andar 1"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                />
              </div>

              <Button onClick={handleAddDevice} className="w-full">
                Adicionar Dispositivo
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Devices List */}
      {facialDevices.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : facialDevices.data && facialDevices.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {facialDevices.data.map((device) => (
            <Card key={device.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{device.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {device.brand} - {device.model}
                    </CardDescription>
                  </div>
                  <div
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      device.isActive
                        ? "bg-green-500/10 text-green-600"
                        : "bg-red-500/10 text-red-600"
                    }`}
                  >
                    {device.isActive ? "Online" : "Offline"}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="text-muted-foreground">IP:</span> {device.ipAddress}:{device.port}
                  </p>
                  {device.location && (
                    <p>
                      <span className="text-muted-foreground">Localização:</span> {device.location}
                    </p>
                  )}
                  {device.lastHealthCheck && (
                    <p>
                      <span className="text-muted-foreground">Última verificação:</span>{" "}
                      {new Date(device.lastHealthCheck).toLocaleString("pt-BR")}
                    </p>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => handleHealthCheck(device.id)}
                  disabled={healthCheck.isPending}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {healthCheck.isPending ? "Verificando..." : "Verificar Status"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Nenhum dispositivo facial configurado. Clique em "Adicionar Dispositivo" para começar.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
