import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, Download, Filter } from "lucide-react";
import { toast } from "sonner";

export default function AccessLogs() {
  const [limit, setLimit] = useState(100);
  const [accessType, setAccessType] = useState<"all" | "granted" | "denied">("all");

  const accessLogs = trpc.logs.accessLogs.list.useQuery({ limit });

  const filteredLogs = accessLogs.data?.filter((log) => {
    if (accessType === "all") return true;
    return log.accessType === accessType;
  }) || [];

  const handleExportPDF = () => {
    toast.info("Exportação em PDF em desenvolvimento");
  };

  const handleExportCSV = () => {
    toast.info("Exportação em CSV em desenvolvimento");
  };

  const getAccessTypeColor = (type: string) => {
    switch (type) {
      case "granted":
        return "bg-green-500/10 text-green-600";
      case "denied":
        return "bg-red-500/10 text-red-600";
      case "manual_override":
        return "bg-yellow-500/10 text-yellow-600";
      default:
        return "bg-gray-500/10 text-gray-600";
    }
  };

  const getAccessTypeLabel = (type: string) => {
    switch (type) {
      case "granted":
        return "Acesso Concedido";
      case "denied":
        return "Acesso Negado";
      case "manual_override":
        return "Abertura Manual";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Registros de Acesso</h1>
        <p className="text-muted-foreground mt-2">
          Visualize e exporte todos os registros de acesso do sistema
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtros</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="accessType">Tipo de Acesso</Label>
              <Select value={accessType} onValueChange={(value: any) => setAccessType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="granted">Acesso Concedido</SelectItem>
                  <SelectItem value="denied">Acesso Negado</SelectItem>
                  <SelectItem value="manual_override">Abertura Manual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="limit">Quantidade de Registros</Label>
              <Select value={limit.toString()} onValueChange={(value) => setLimit(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="500">500</SelectItem>
                  <SelectItem value="1000">1000</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button variant="outline" className="flex-1" onClick={handleExportPDF}>
                <Download className="mr-2 h-4 w-4" />
                Exportar PDF
              </Button>
              <Button variant="outline" className="flex-1" onClick={handleExportCSV}>
                <Download className="mr-2 h-4 w-4" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Registros</CardTitle>
          <CardDescription>
            Total de {filteredLogs.length} registro(s) encontrado(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {accessLogs.isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredLogs.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Tipo de Acesso</TableHead>
                    <TableHead>Dispositivo</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Confiança</TableHead>
                    <TableHead>Notas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium">
                        {new Date(log.timestamp).toLocaleString("pt-BR")}
                      </TableCell>
                      <TableCell>
                        <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getAccessTypeColor(log.accessType)}`}>
                          {getAccessTypeLabel(log.accessType)}
                        </div>
                      </TableCell>
                      <TableCell>
                        Dispositivo #{log.facialDeviceId}
                      </TableCell>
                      <TableCell>
                        {log.userId ? `Usuário #${log.userId}` : "Desconhecido"}
                      </TableCell>
                      <TableCell>
                        {log.confidence ? `${(log.confidence as any).toFixed(2)}%` : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {log.notes || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Nenhum registro de acesso encontrado com os filtros selecionados.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
