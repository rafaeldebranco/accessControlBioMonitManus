import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Camera, Lock, Users, Activity } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Dashboard() {
  const { user } = useAuth();
  
  // Fetch devices and logs data
  const facialDevices = trpc.devices.facialDevices.list.useQuery();
  const videoDevices = trpc.devices.videoDevices.list.useQuery();
  const accessLogs = trpc.logs.accessLogs.list.useQuery({ limit: 10 });
  const videoEvents = trpc.logs.videoEvents.list.useQuery({ limit: 10 });

  const isLoading =
    facialDevices.isLoading ||
    videoDevices.isLoading ||
    accessLogs.isLoading ||
    videoEvents.isLoading;

  const stats = [
    {
      title: "Dispositivos Faciais",
      value: facialDevices.data?.length || 0,
      icon: Lock,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Câmeras e Vídeo",
      value: videoDevices.data?.length || 0,
      icon: Camera,
      color: "bg-purple-500/10 text-purple-600",
    },
    {
      title: "Registros Hoje",
      value: accessLogs.data?.length || 0,
      icon: Activity,
      color: "bg-green-500/10 text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Bem-vindo, {user?.name}!</h1>
        <p className="text-muted-foreground mt-2">
          Aqui está um resumo do seu sistema de controle de acesso e monitoramento
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="text-2xl font-bold">{stat.value}</div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Access Logs */}
        <Card>
          <CardHeader>
            <CardTitle>Registros de Acesso Recentes</CardTitle>
            <CardDescription>Últimos 10 acessos registrados</CardDescription>
          </CardHeader>
          <CardContent>
            {accessLogs.isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : accessLogs.data && accessLogs.data.length > 0 ? (
              <div className="space-y-3">
                {accessLogs.data.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex-1">
                      <p className="text-sm font-medium">
                        {log.accessType === "granted" ? "✓ Acesso Concedido" : "✗ Acesso Negado"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        log.accessType === "granted"
                          ? "bg-green-500/10 text-green-600"
                          : "bg-red-500/10 text-red-600"
                      }`}
                    >
                      {log.accessType}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Nenhum registro de acesso encontrado</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Video Events */}
        <Card>
          <CardHeader>
            <CardTitle>Eventos de Vídeo Recentes</CardTitle>
            <CardDescription>Últimos 10 eventos registrados</CardDescription>
          </CardHeader>
          <CardContent>
            {videoEvents.isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : videoEvents.data && videoEvents.data.length > 0 ? (
              <div className="space-y-3">
                {videoEvents.data.map((event) => (
                  <div key={event.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex-1">
                      <p className="text-sm font-medium capitalize">
                        {event.eventType.replace(/_/g, " ")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.timestamp).toLocaleString("pt-BR")}
                      </p>
                    </div>
                    <div className="px-2 py-1 rounded text-xs font-medium bg-blue-500/10 text-blue-600">
                      {event.eventType}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Nenhum evento de vídeo encontrado</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
