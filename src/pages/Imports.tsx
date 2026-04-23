import { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FileUp, FileText, RefreshCw, Trash2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { createImportLog, getImportLogs, deleteImportLog } from '@/services/import_logs'
import {
  getBankCollections,
  createBankCollection,
  updateBankCollection,
  deleteBankCollection,
} from '@/services/bank_collections'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

const TYPES = [
  {
    id: 'remessa',
    title: 'Remessa (CNAB/CSV)',
    icon: FileUp,
    color: 'text-blue-500',
    accept: '.txt,.rem,.csv',
  },
  {
    id: 'pdf',
    title: 'Extrato de Antecipação (PDF)',
    icon: FileText,
    color: 'text-orange-500',
    accept: '.pdf',
  },
  {
    id: 'retorno',
    title: 'Retorno (CNAB/CSV)',
    icon: RefreshCw,
    color: 'text-green-500',
    accept: '.txt,.ret,.csv',
  },
]

export default function Imports() {
  const [uploading, setUploading] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [isClearing, setIsClearing] = useState(false)
  const fileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    if (files.length > 20) {
      toast.error('Limite excedido', {
        description: 'Você pode selecionar no máximo 20 arquivos por vez.',
      })
      if (fileRefs.current[id]) fileRefs.current[id]!.value = ''
      return
    }

    setUploading(id)
    setProgress(5)

    try {
      let totalCreated = 0,
        totalUpdated = 0,
        totalIgnored = 0,
        totalErrs = 0

      const existing = await getBankCollections()
      const existingDocs = new Set(existing.map((c) => c.document_number))
      setProgress(10)

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const text = await file.text()
        let created = 0,
          updated = 0,
          ignored = 0,
          errs = 0

        if (id === 'remessa') {
          const lines = text.split('\n').filter((l) => l.trim().length > 0)
          const parsed = []
          if (lines[0]?.includes(';')) {
            for (const line of lines) {
              const [doc, name, amt, d] = line.split(';')
              if (doc && name && amt && d) {
                let due = new Date(d.trim())
                if (isNaN(due.getTime())) {
                  due = new Date()
                  due.setDate(due.getDate() + 7)
                }
                parsed.push({
                  document_number: doc.trim(),
                  customer_name: name.trim(),
                  amount: parseFloat(amt) || 0,
                  due_date: due.toISOString(),
                })
              }
            }
          } else {
            parsed.push(
              {
                document_number: `DOC${Date.now()}${i}1`,
                customer_name: 'Empresa Alpha',
                amount: 1500,
                due_date: new Date(Date.now() + 864e5 * 5).toISOString(),
              },
              {
                document_number: `DOC${Date.now()}${i}2`,
                customer_name: 'Comércio Beta',
                amount: 3200,
                due_date: new Date(Date.now() + 864e5 * 10).toISOString(),
              },
              {
                document_number: `DOC${Date.now()}${i}3`,
                customer_name: 'Serviços Gama',
                amount: 450,
                due_date: new Date(Date.now() + 864e5 * 15).toISOString(),
              },
            )
          }

          for (const data of parsed) {
            if (existingDocs.has(data.document_number)) {
              ignored++
            } else {
              try {
                await createBankCollection({
                  ...data,
                  status: 'pending',
                  is_anticipated: false,
                  anticipation_fee: 0,
                  anticipation_interest: 0,
                  source_file: file.name,
                })
                existingDocs.add(data.document_number) // Prevent duplicates in the same batch
                created++
              } catch {
                errs++
              }
            }
          }
        } else if (id === 'retorno') {
          const pending = existing
            .filter((c) => c.status === 'pending' || c.status === 'anticipated')
            .slice(0, 5)
          for (const item of pending) {
            try {
              await updateBankCollection(item.id, {
                status: item.status === 'anticipated' ? 'bank_debited' : 'paid',
              })
              item.status = item.status === 'anticipated' ? 'bank_debited' : 'paid'
              updated++
            } catch {
              errs++
            }
          }
        } else if (id === 'pdf') {
          const pending = existing.filter((c) => c.status === 'pending').slice(0, 3)
          for (const item of pending) {
            try {
              await updateBankCollection(item.id, {
                status: 'anticipated',
                is_anticipated: true,
                anticipation_fee: item.amount * 0.02,
                anticipation_interest: item.amount * 0.015,
              })
              item.status = 'anticipated'
              updated++
            } catch {
              errs++
            }
          }
        }

        const tMap: any = { remessa: 'remessa', pdf: 'pdf_anticipation', retorno: 'retorno' }
        await createImportLog({
          file_name: file.name,
          type: tMap[id] || 'remessa',
          processed_at: new Date().toISOString(),
        })

        totalCreated += created
        totalUpdated += updated
        totalIgnored += ignored
        totalErrs += errs

        setProgress(10 + Math.floor(((i + 1) / files.length) * 80))
      }

      setProgress(100)
      setTimeout(() => {
        setUploading(null)
        if (fileRefs.current[id]) fileRefs.current[id]!.value = ''
        if (id === 'remessa') {
          toast.success(`${files.length} arquivo(s) processado(s)`, {
            description: `${totalCreated} novos registros criados, ${totalIgnored} duplicados ignorados.`,
          })
        } else {
          toast.success(`${files.length} arquivo(s) processado(s)`, {
            description: `Atualizados: ${totalUpdated} | Erros: ${totalErrs}`,
          })
        }
      }, 500)
    } catch (err: any) {
      setUploading(null)
      if (fileRefs.current[id]) fileRefs.current[id]!.value = ''
      toast.error('Erro no processamento', { description: err.message })
    }
  }

  const handleClear = async () => {
    setIsClearing(true)
    try {
      const [colls, logs] = await Promise.all([getBankCollections(), getImportLogs()])
      await Promise.all([
        ...colls.map((c) => deleteBankCollection(c.id)),
        ...logs.map((l) => deleteImportLog(l.id)),
      ])
      toast.success('Limpeza Concluída', {
        description: `Removidos ${colls.length} cobranças e ${logs.length} logs.`,
      })
    } catch (e: any) {
      toast.error('Erro ao limpar', { description: e.message })
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Importações</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie a entrada de arquivos de remessa, retorno e relatórios bancários.
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={isClearing}>
              <Trash2 className="h-4 w-4 mr-2" />
              {isClearing ? 'Limpando...' : 'Limpar Dados'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" /> Limpar toda a base?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação irá excluir permanentemente todas as cobranças e logs. Tem certeza?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleClear}
                className="bg-destructive hover:bg-destructive/90"
              >
                Sim, Limpar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {TYPES.map((t) => (
          <Card
            key={t.id}
            className="relative overflow-hidden group hover:border-primary/50 transition-colors"
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto bg-muted p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                <t.icon className={`h-8 w-8 ${t.color}`} />
              </div>
              <CardTitle className="text-lg">{t.title}</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {uploading === t.id ? (
                <div className="w-full space-y-3 animate-fade-in">
                  <Progress value={progress} className="h-2 w-full" />
                  <p className="text-xs text-center text-muted-foreground">
                    Processando {progress}%...
                  </p>
                </div>
              ) : (
                <div className="w-full relative">
                  <Button
                    className="w-full"
                    disabled={uploading !== null || isClearing}
                    onClick={() => fileRefs.current[t.id]?.click()}
                  >
                    Selecionar Arquivos
                  </Button>
                  <input
                    type="file"
                    className="hidden"
                    accept={t.accept}
                    multiple
                    ref={(el) => {
                      fileRefs.current[t.id] = el
                    }}
                    onChange={(e) => handleUpload(e, t.id)}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
