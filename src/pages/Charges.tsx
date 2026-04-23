import { useEffect, useState } from 'react'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Search, SlidersHorizontal, Eye, ExternalLink, Plus, Pencil, Trash2 } from 'lucide-react'
import { formatCurrency, formatDate, getStatusBadgeClass } from '@/lib/utils'
import { useRealtime } from '@/hooks/use-realtime'
import {
  getBankCollections,
  createBankCollection,
  updateBankCollection,
  deleteBankCollection,
  BankCollection,
} from '@/services/bank_collections'
import { toast } from 'sonner'

export default function Charges() {
  const [charges, setCharges] = useState<BankCollection[]>([])

  const loadData = async () => {
    const c = await getBankCollections()
    setCharges(c)
  }
  useEffect(() => {
    loadData()
  }, [])
  useRealtime('bank_collections', loadData)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [selectedCharge, setSelectedCharge] = useState<BankCollection | null>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formData, setFormData] = useState<Partial<BankCollection>>({})
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const statusMap: Record<string, string> = {
    pending: 'Enviado',
    paid: 'Pago',
    overdue: 'Atrasado',
    anticipated: 'Antecipado',
    bank_debited: 'Debitado pelo Banco',
  }

  const filteredCharges = charges.filter((charge) => {
    const matchesSearch =
      charge.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      charge.document_number.toLowerCase().includes(searchTerm.toLowerCase())
    const mappedStatus = statusMap[charge.status] || charge.status
    const matchesStatus = statusFilter === 'Todos' || mappedStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const openAddForm = () => {
    setFormData({ status: 'pending', amount: 0, due_date: new Date().toISOString().split('T')[0] })
    setFormErrors({})
    setIsFormOpen(true)
  }

  const openEditForm = (c: BankCollection, e: React.MouseEvent) => {
    e.stopPropagation()
    setFormData({ ...c, due_date: new Date(c.due_date).toISOString().split('T')[0] })
    setFormErrors({})
    setIsFormOpen(true)
  }

  const handleSave = async () => {
    const errors: Record<string, string> = {}
    if (!formData.customer_name?.trim()) errors.customer_name = 'Nome é obrigatório.'
    if (!formData.document_number?.trim()) errors.document_number = 'Documento é obrigatório.'
    if (!formData.amount || formData.amount <= 0) errors.amount = 'Valor deve ser positivo.'
    if (!formData.due_date) errors.due_date = 'Data de vencimento é obrigatória.'

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      if (formData.id) {
        await updateBankCollection(formData.id, formData)
        toast.success('Cobrança atualizada com sucesso.')
      } else {
        await createBankCollection(formData)
        toast.success('Cobrança criada com sucesso.')
      }
      setIsFormOpen(false)
      loadData()
    } catch (err: any) {
      toast.error('Erro ao salvar', { description: err.message })
    }
  }

  const handleDelete = async () => {
    if (deleteConfirm) {
      try {
        await deleteBankCollection(deleteConfirm)
        toast.success('Cobrança excluída.')
        setDeleteConfirm(null)
        loadData()
      } catch (err: any) {
        toast.error('Erro ao excluir', { description: err.message })
      }
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestão de Cobranças</h1>
          <p className="text-muted-foreground mt-1">
            Consulte e filtre todas as cobranças registradas.
          </p>
        </div>
        <Button onClick={openAddForm}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Cobrança
        </Button>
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
                filteredCharges.map((charge) => {
                  const mappedStatus = statusMap[charge.status] || charge.status
                  return (
                    <TableRow key={charge.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="font-medium pl-6">{charge.customer_name}</TableCell>
                      <TableCell className="font-mono text-xs">{charge.document_number}</TableCell>
                      <TableCell>{formatDate(charge.due_date)}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(charge.amount)}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getStatusBadgeClass(mappedStatus)}>
                          {mappedStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-6 space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => openEditForm(charge, e)}
                        >
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation()
                            setDeleteConfirm(charge.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedCharge(charge)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Detalhes
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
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
                <SheetTitle className="text-2xl">{selectedCharge.customer_name}</SheetTitle>
                <SheetDescription className="text-base mt-2">
                  Detalhes da cobrança e histórico.
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor da Cobrança</p>
                    <p className="text-xl font-bold">{formatCurrency(selectedCharge.amount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status Atual</p>
                    <Badge
                      variant="outline"
                      className={`mt-1 ${getStatusBadgeClass(statusMap[selectedCharge.status] || selectedCharge.status)}`}
                    >
                      {statusMap[selectedCharge.status] || selectedCharge.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Documento (NF)</p>
                    <p className="font-mono text-sm font-medium mt-1">
                      {selectedCharge.document_number}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Data de Vencimento</p>
                    <p className="font-medium mt-1">{formatDate(selectedCharge.due_date)}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    Histórico de Eventos
                  </h3>
                  <div className="relative pl-4 border-l-2 border-muted space-y-6">
                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary border-2 border-background" />
                      <p className="text-sm font-medium">Registro criado no sistema</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDate(selectedCharge.created)}
                      </p>
                    </div>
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

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{formData.id ? 'Editar Cobrança' : 'Nova Cobrança'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Nome do Cliente</Label>
              <Input
                value={formData.customer_name || ''}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              />
              {formErrors.customer_name && (
                <p className="text-sm text-destructive">{formErrors.customer_name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Documento (NF)</Label>
              <Input
                value={formData.document_number || ''}
                onChange={(e) => setFormData({ ...formData, document_number: e.target.value })}
              />
              {formErrors.document_number && (
                <p className="text-sm text-destructive">{formErrors.document_number}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Valor (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={formData.amount || ''}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
              />
              {formErrors.amount && <p className="text-sm text-destructive">{formErrors.amount}</p>}
            </div>
            <div className="space-y-2">
              <Label>Vencimento</Label>
              <Input
                type="date"
                value={formData.due_date || ''}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
              {formErrors.due_date && (
                <p className="text-sm text-destructive">{formErrors.due_date}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(val: any) => setFormData({ ...formData, status: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Enviado</SelectItem>
                  <SelectItem value="paid">Pago</SelectItem>
                  <SelectItem value="overdue">Atrasado</SelectItem>
                  <SelectItem value="anticipated">Antecipado</SelectItem>
                  <SelectItem value="bank_debited">Debitado pelo Banco</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSave}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação não pode ser desfeita. A cobrança será removida permanentemente da base de
              dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
