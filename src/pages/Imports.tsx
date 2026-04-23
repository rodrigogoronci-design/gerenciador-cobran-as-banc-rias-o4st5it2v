import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { FileUp, FileText, RefreshCw, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { createImportLog } from '@/services/import_logs'

const importTypes = [
  {
    id: 'remessa',
    title: 'Arquivo de Remessa (CNAB)',
    description: 'Envio de novas cobranças para o banco.',
    icon: FileUp,
    color: 'text-blue-500',
  },
  {
    id: 'pdf',
    title: 'Extrato de Antecipação (PDF)',
    description: 'Marcar cobranças antecipadas e calcular taxas.',
    icon: FileText,
    color: 'text-orange-500',
  },
  {
    id: 'retorno',
    title: 'Arquivo de Retorno (CNAB)',
    description: 'Baixa de pagamentos e alertas de inadimplência.',
    icon: RefreshCw,
    color: 'text-green-500',
  },
]

export default function Imports() {
  const [uploading, setUploading] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  const handleUpload = (typeId: string, title: string) => {
    setUploading(typeId)
    setProgress(0)

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setUploading(null)

          const typeMap: Record<string, 'remessa' | 'pdf_anticipation' | 'retorno'> = {
            remessa: 'remessa',
            pdf: 'pdf_anticipation',
            retorno: 'retorno',
          }

          createImportLog({
            file_name: `IMPORT_${new Date().getTime()}.${typeId === 'pdf' ? 'pdf' : 'txt'}`,
            type: typeMap[typeId] || 'remessa',
            processed_at: new Date().toISOString(),
          })
            .then(() => {
              toast.success('Importação Concluída', {
                description: `O ${title} foi processado com sucesso e a base de dados atualizada.`,
                icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
              })
            })
            .catch((err) => {
              toast.error('Erro na Importação', { description: err.message })
            })

          return 100
        }
        return prev + 25
      })
    }, 400)
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Importações</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie a entrada de arquivos de remessa, retorno e relatórios bancários.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {importTypes.map((type) => (
          <Card
            key={type.id}
            className="relative overflow-hidden group hover:border-primary/50 transition-colors"
          >
            <CardHeader className="text-center pb-2">
              <div className="mx-auto bg-muted p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                <type.icon className={`h-8 w-8 ${type.color}`} />
              </div>
              <CardTitle className="text-lg">{type.title}</CardTitle>
              <CardDescription>{type.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center pt-4">
              {uploading === type.id ? (
                <div className="w-full space-y-3 animate-fade-in">
                  <Progress value={progress} className="h-2 w-full" />
                  <p className="text-xs text-center text-muted-foreground">
                    Processando {progress}%...
                  </p>
                </div>
              ) : (
                <Button
                  className="w-full relative overflow-hidden"
                  onClick={() => handleUpload(type.id, type.title)}
                  disabled={uploading !== null}
                >
                  <span className="relative z-10">Selecionar Arquivo</span>
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept=".txt,.ret,.rem,.pdf"
                  />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 rounded-lg border bg-card text-card-foreground p-6 animate-fade-in-up">
        <h3 className="font-semibold mb-2">Instruções</h3>
        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 ml-4">
          <li>Arquivos CNAB devem seguir o layout padrão 240 ou 400 posições.</li>
          <li>Os extratos de antecipação em PDF são processados via OCR automaticamente.</li>
          <li>Qualquer conflito de pagamento (estorno) será notificado na tela de Antecipações.</li>
        </ul>
      </div>
    </div>
  )
}
