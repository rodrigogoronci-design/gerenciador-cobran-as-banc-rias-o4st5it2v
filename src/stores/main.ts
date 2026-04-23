import { useSyncExternalStore } from 'react'

export type ChargeStatus = 'Enviado' | 'Pago' | 'Atrasado' | 'Antecipado' | 'Debitado pelo Banco'

export interface Charge {
  id: string
  customer: string
  documentId: string
  dueDate: string
  value: number
  status: ChargeStatus
  history: { date: string; action: string }[]
}

export interface Activity {
  id: string
  date: string
  description: string
  type: 'upload' | 'alert' | 'system'
}

interface State {
  charges: Charge[]
  activities: Activity[]
  simulateImport: (type: string) => void
}

const generateMockCharges = (): Charge[] => [
  {
    id: 'CHG-1001',
    customer: 'TechCorp Brasil SA',
    documentId: 'NF-84729',
    dueDate: '2026-05-15',
    value: 24500.0,
    status: 'Antecipado',
    history: [
      { date: '2026-04-10', action: 'Remessa enviada ao banco' },
      { date: '2026-04-12', action: 'Antecipação confirmada via PDF' },
    ],
  },
  {
    id: 'CHG-1002',
    customer: 'Comercial Souza Ltda',
    documentId: 'NF-84730',
    dueDate: '2026-05-02',
    value: 8320.5,
    status: 'Debitado pelo Banco',
    history: [
      { date: '2026-04-01', action: 'Remessa enviada ao banco' },
      { date: '2026-04-05', action: 'Antecipação confirmada via PDF' },
      { date: '2026-05-04', action: 'Retorno: Pagamento não efetuado (Estorno)' },
    ],
  },
  {
    id: 'CHG-1003',
    customer: 'Construtora Horizonte',
    documentId: 'NF-84731',
    dueDate: '2026-05-20',
    value: 15400.0,
    status: 'Enviado',
    history: [{ date: '2026-04-18', action: 'Remessa enviada ao banco' }],
  },
  {
    id: 'CHG-1004',
    customer: 'Mercado do Bairro',
    documentId: 'NF-84732',
    dueDate: '2026-04-20',
    value: 1250.0,
    status: 'Atrasado',
    history: [{ date: '2026-04-05', action: 'Remessa enviada ao banco' }],
  },
  {
    id: 'CHG-1005',
    customer: 'Lojas Americanas',
    documentId: 'NF-84733',
    dueDate: '2026-04-25',
    value: 9800.0,
    status: 'Pago',
    history: [
      { date: '2026-04-10', action: 'Remessa enviada ao banco' },
      { date: '2026-04-26', action: 'Retorno: Pagamento efetuado' },
    ],
  },
  {
    id: 'CHG-1006',
    customer: 'Serviços Gerais XYZ',
    documentId: 'NF-84734',
    dueDate: '2026-05-30',
    value: 5400.0,
    status: 'Antecipado',
    history: [
      { date: '2026-04-15', action: 'Remessa enviada ao banco' },
      { date: '2026-04-18', action: 'Antecipação confirmada via PDF' },
    ],
  },
  {
    id: 'CHG-1007',
    customer: 'Farmácia Central',
    documentId: 'NF-84735',
    dueDate: '2026-05-05',
    value: 3200.0,
    status: 'Enviado',
    history: [{ date: '2026-04-20', action: 'Remessa enviada ao banco' }],
  },
  {
    id: 'CHG-1008',
    customer: 'Posto Saúde & Vida',
    documentId: 'NF-84736',
    dueDate: '2026-04-15',
    value: 7600.0,
    status: 'Debitado pelo Banco',
    history: [
      { date: '2026-03-25', action: 'Remessa enviada ao banco' },
      { date: '2026-03-28', action: 'Antecipação confirmada via PDF' },
      { date: '2026-04-17', action: 'Retorno: Pagamento não efetuado (Estorno)' },
    ],
  },
]

const generateMockActivities = (): Activity[] => [
  {
    id: '1',
    date: '2026-04-23T14:30:00Z',
    description: 'Arquivo de Retorno (CNAB) processado com sucesso.',
    type: 'upload',
  },
  {
    id: '2',
    date: '2026-04-22T09:15:00Z',
    description: 'Alerta: 2 cobranças debitadas pelo banco por inadimplência.',
    type: 'alert',
  },
  {
    id: '3',
    date: '2026-04-20T16:45:00Z',
    description: 'PDF de Antecipação integrado. 15 novas antecipações registradas.',
    type: 'upload',
  },
]

let state: State = {
  charges: generateMockCharges(),
  activities: generateMockActivities(),
  simulateImport: () => {},
}

const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => state

const updateState = (newState: Partial<State>) => {
  state = { ...state, ...newState }
  listeners.forEach((l) => l())
}

state.simulateImport = (type: string) => {
  updateState({
    activities: [
      {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        description: `Arquivo ${type} importado e conciliado.`,
        type: 'upload',
      },
      ...state.activities,
    ],
  })
}

export default function useMainStore() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
