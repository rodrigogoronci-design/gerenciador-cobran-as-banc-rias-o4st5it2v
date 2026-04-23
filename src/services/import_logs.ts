import pb from '@/lib/pocketbase/client'

export interface ImportLog {
  id: string
  file_name: string
  type: 'remessa' | 'retorno' | 'pdf_anticipation'
  processed_at: string
  created: string
  updated: string
}

export const getImportLogs = () =>
  pb.collection('import_logs').getFullList<ImportLog>({ sort: '-created' })
export const createImportLog = (data: Partial<ImportLog>) =>
  pb.collection('import_logs').create<ImportLog>(data)
export const deleteImportLog = (id: string) => pb.collection('import_logs').delete(id)
