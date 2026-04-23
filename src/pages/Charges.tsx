import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Search, SlidersHorizontal, Eye, ExternalLink } from 'lucide-react'
import useMainStore, { Charge } from '@/stores/main'
import { formatCurrency, formatDate, getStatusBadgeClass } from '@/lib/utils'

export default function Charges() {
  const { charges } = useMainStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null)

  const filteredCharges = charges.filter((charge) => {
    const matchesSearch =
      charge.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      charge.documentId.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'Todos' || charge.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Cobranças</h1>
          <p className="text-muted-foreground mt-1">
            Consulte e filtre todas as cobranças registradas.
          </p>
        </div>
      </div>

      <Card className="shadow-subtle">
        <div className="p-4 border-b flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente ou documento..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground hidden sm:block" />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os Status</SelectItem>
                <SelectItem value="Enviado">Enviado</SelectItem>
                <SelectItem value="Pago">Pago</SelectItem>
                <SelectItem value="Atrasado">Atrasado</SelectItem>
                <SelectItem value="Antecipado">Antecipado</SelectItem>
                <SelectItem value="Debitado pelo Banco">Debitado pelo Banco</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="pl-6">Cliente</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCharges.length > 0 ? (
                filteredCharges.map((charge) => (
                  <TableRow key={charge.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium pl-6">{charge.customer}</TableCell>
                    <TableCell className="font-mono text-xs">{charge.documentId}</TableCell>
                    <TableCell>{formatDate(charge.dueDate)}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(charge.value)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getStatusBadgeClass(charge.status)}>
                        {charge.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedCharge(charge)}>
                        <Eye className="h-4 w-4 mr-2" />
                        Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Nenhuma cobrança encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Sheet open={!!selectedCharge} onOpenChange={(open) => !open && setSelectedCharge(null)}>
        <SheetContent className="sm:max-w-md w-full overflow-y-auto">
          {selectedCharge && (
            <>
              <SheetHeader className="pb-6 border-b mb-6">
                <SheetTitle className="text-2xl">{selectedCharge.customer}</SheetTitle>
                <SheetDescription className="text-base mt-2">
                  Detalhes da cobrança e histórico bancário.
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor da Cobrança</p>
                    <p className="text-xl font-bold">{formatCurrency(selectedCharge.value)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status Atual</p>
                    <Badge
                      variant="outline"
                      className={`mt-1 ${getStatusBadgeClass(selectedCharge.status)}`}
                    >
                      {selectedCharge.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Documento (NF)</p>
                    <p className="font-mono text-sm font-medium mt-1">
                      {selectedCharge.documentId}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Data de Vencimento</p>
                    <p className="font-medium mt-1">{formatDate(selectedCharge.dueDate)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    Histórico de Eventos
                  </h3>
                  <div className="relative pl-4 border-l-2 border-muted space-y-6">
                    {selectedCharge.history.map((event, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" />
                        <p className="text-sm font-medium">{event.action}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDate(event.date)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t">
                  <Button className="w-full" variant="outline">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Abrir no ERP
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  )
}
