import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import useMainStore from '@/stores/main'
import { formatCurrency, formatDate, getStatusBadgeClass } from '@/lib/utils'
import { AlertTriangle, TrendingUp, ShieldAlert } from 'lucide-react'

export default function Anticipations() {
  const { charges } = useMainStore()

  const anticipations = charges.filter(
    (c) => c.status === 'Antecipado' || c.status === 'Debitado pelo Banco',
  )

  const totalAnticipated = anticipations
    .filter((c) => c.status === 'Antecipado')
    .reduce((acc, c) => acc + c.value, 0)
  const totalDebt = anticipations
    .filter((c) => c.status === 'Debitado pelo Banco')
    .reduce((acc, c) => acc + c.value, 0)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Conciliação de Antecipações</h1>
        <p className="text-muted-foreground mt-1">
          Monitore os recebimentos adiantados e resolva estornos do banco.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-primary/5 border-primary/20 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-primary">Montante Antecipado</CardTitle>
            <TrendingUp className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {formatCurrency(totalAnticipated)}
            </div>
            <p className="text-sm text-primary/70 mt-1">
              Valores recebidos com sucesso e em regularidade.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-destructive/5 border-destructive/20 shadow-none relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-destructive/10 rounded-bl-full -z-10 translate-x-8 -translate-y-8" />
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-destructive">
              Dívida com o Banco (Estornos)
            </CardTitle>
            <ShieldAlert className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{formatCurrency(totalDebt)}</div>
            <p className="text-sm text-destructive/70 mt-1">
              Inadimplência do cliente resulta em débito na sua conta.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-subtle">
        <CardHeader>
          <CardTitle>Listagem de Cobranças Antecipadas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="pl-6">Cliente</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Valor Antecipado</TableHead>
                <TableHead>Status Bancário</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anticipations.length > 0 ? (
                anticipations.map((charge) => {
                  const isDebit = charge.status === 'Debitado pelo Banco'
                  return (
                    <TableRow
                      key={charge.id}
                      className={
                        isDebit ? 'bg-destructive/5 hover:bg-destructive/10' : 'hover:bg-muted/30'
                      }
                    >
                      <TableCell className="font-medium pl-6">
                        <div className="flex items-center gap-2">
                          {isDebit && (
                            <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
                          )}
                          {charge.customer}
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(charge.dueDate)}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(charge.value)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusBadgeClass(charge.status)}>
                          {charge.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    Nenhuma antecipação registrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
