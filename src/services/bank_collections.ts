import pb from '@/lib/pocketbase/client'

export interface BankCollection {
  id: string
  customer_name: string
  document_number: string
  amount: number
  due_date: string
  status: 'pending' | 'paid' | 'overdue' | 'anticipated' | 'bank_debited'
  is_anticipated: boolean
  anticipation_fee: number
  anticipation_interest: number
  source_file?: string
  created: string
  updated: string
}

export const getBankCollections = () =>
  pb.collection('bank_collections').getFullList<BankCollection>({ sort: '-created' })
export const getBankCollection = (id: string) =>
  pb.collection('bank_collections').getOne<BankCollection>(id)
export const createBankCollection = (data: Partial<BankCollection>) =>
  pb.collection('bank_collections').create<BankCollection>(data)
export const updateBankCollection = (id: string, data: Partial<BankCollection>) =>
  pb.collection('bank_collections').update<BankCollection>(id, data)
export const deleteBankCollection = (id: string) => pb.collection('bank_collections').delete(id)
