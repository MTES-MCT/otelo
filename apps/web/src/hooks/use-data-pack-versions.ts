import { useQuery } from '@tanstack/react-query'
import { useQueryState } from 'nuqs'

export interface DataPackVersion {
  id: string
  millesime: string
  label: string
  isActive: boolean
  createdAt: string
}

export function useDataPackVersions() {
  return useQuery<DataPackVersion[]>({
    queryKey: ['data-pack-versions'],
    queryFn: async () => {
      const response = await fetch('/api/data-pack-versions')
      if (!response.ok) {
        throw new Error('Failed to fetch data pack versions')
      }
      return response.json()
    },
  })
}

/**
 * Millésime du paramétrage en cours : celui de l'URL, ou à défaut celui du pack de données actif.
 *
 * `MillesimeInitializer` (création) et le formulaire de modification amorcent le paramètre `millesime` ;
 * entre-temps, c'est le pack actif que la simulation prendra, pas une année fixe.
 */
export function useCurrentMillesime(): string | null {
  const [millesime] = useQueryState('millesime')
  const { data: dataPackVersions } = useDataPackVersions()
  return millesime || dataPackVersions?.find((version) => version.isActive)?.millesime || null
}
