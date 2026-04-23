import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import { AlertTriangle, TrendingUp, DollarSign, Activity, Receipt, UploadCloud } from 'lucide-react'
import useMainStore from '@/stores/main'
import { formatCurrency, formatDate } from '@/lib/utils'

const chartData = [
  { name: 'Jan', enviado: 40000, pago: 24000 },
  { name: 'Fev', enviado: 30000, pago: 13980 },
  { name: 'Mar', enviado: 50000, pago: 38000 },
  { name: 'Abr', enviado: 27800, pago: 20080 },
  { name: 'Mai', enviado: 48900, pago: 18000 },
  { name: 'Jun', enviado: 53900, pago: 41000 },
]

const chartConfig = {
  enviado: { label: 'Enviado', color: 'hsl(var(--primary))' },
  pago: { label: 'Pago', color: 'hsl(var(--chart-2))' },
}

export default function Index() {
  const { charges, activities } = useMainStore()

  const totalEmAberto = charges
    .filter((c) => c.status === 'Enviado' || c.status === 'Atrasado')
    .reduce((acc, c) => acc + c.value, 0)
  const totalAntecipado = charges
    .filter((c) => c.status === 'Antecipado')
    .reduce((acc, c) => acc + c.value, 0)
  const debitosBanco = charges.filter((c) => c.status === 'Debitado pelo Banco')
  const totalDebitado = debitosBanco.reduce((acc, c) => acc + c.value, 0)
  const taxasEJuros = totalAntecipado * 0.035

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Resumo financeiro e conciliação bancária.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-subtle hover:shadow-elevation transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total em Aberto</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEmAberto)}</div>
            <p className="text-xs text-muted-foreground mt-1">Cobranças enviadas não pagas</p>
          </CardContent>
        </Card>
        <Card className="shadow-subtle hover:shadow-elevation transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Antecipado</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatCurrency(totalAntecipado)}</div>
            <p className="text-xs text-muted-foreground mt-1">Líquido já recebido</p>
          </CardContent>
        </Card>
        <Card className="shadow-subtle border-destructive/20 hover:shadow-elevation transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-destructive">
              Alertas de Estorno
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalDebitado)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {debitosBanco.length} cobranças debitadas pelo banco
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-subtle hover:shadow-elevation transition-all duration-300">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxas e Juros (Est.)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(taxasEJuros)}</div>
            <p className="text-xs text-muted-foreground mt-1">3.5% sobre montante antecipado</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4 lg:col-span-5 shadow-subtle">
          <CardHeader>
            <CardTitle>Histórico de Cobranças (Últimos 6 Meses)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <ComposedChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tickMargin={10} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `R$${val / 1000}k`}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="enviado"
                  fill="var(--color-enviado)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={40}
                />
                <Line
                  type="monotone"
                  dataKey="pago"
                  stroke="var(--color-pago)"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </ComposedChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 lg:col-span-2 shadow-subtle">
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {activities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary mt-0.5">
                    {activity.type === 'upload' ? (
                      <UploadCloud className="h-4 w-4" />
                    ) : activity.type === 'alert' ? (
                      <AlertTriangle className="h-4 w-4 text-destructive" />
                    ) : (
                      <Activity className="h-4 w-4" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium leading-none">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(activity.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
