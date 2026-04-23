import pb from '@/lib/pocketbase/client'

export const resetSystem = () => {
  return pb.send('/backend/v1/system/reset', { method: 'POST' })
}
