import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

export const useSynchroDs = () => {
  // L'erreur doit remonter jusqu'à useMutation : l'avaler affichait le message de succès même en cas d'échec.
  const runSynchro = async () => {
    const response = await fetch('/api/cron/synchro', { method: 'POST' })

    if (!response.ok) {
      throw new Error('Failed to synchro ds')
    }
  }

  return useMutation({
    mutationFn: runSynchro,
    onSuccess: () => {
      toast.success('Synchronisation Démarches Simplifiées effectuée avec succès')
    },
    onError: () => {
      toast.error('Erreur lors de la synchronisation Démarches Simplifiées')
    },
  })
}
