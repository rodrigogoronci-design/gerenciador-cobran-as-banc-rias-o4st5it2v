import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function formatDate(dateString: string): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('pt-BR').format(
    new Date(date.getTime() + date.getTimezoneOffset() * 60000),
  )
}

export function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'Pago':
      return 'bg-green-100 text-green-800 hover:bg-green-200 border-green-200'
    case 'Antecipado':
      return 'bg-orange-100 text-orange-800 hover:bg-orange-200 border-orange-200'
    case 'Debitado pelo Banco':
      return 'bg-red-100 text-red-800 hover:bg-red-200 border-red-200'
    case 'Enviado':
      return 'bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-200'
    case 'Atrasado':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}
