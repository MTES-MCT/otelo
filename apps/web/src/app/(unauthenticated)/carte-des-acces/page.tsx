import { fr } from '@codegouvfr/react-dsfr'
import Alert from '@codegouvfr/react-dsfr/Alert'
import type { Metadata } from 'next'
import { AccessAuthorizationOptions } from '~/components/access/access-authorization-options'
import { getPublicAccessStructures } from '~/server-only/access/get-public-access-structures'
import { AccessStructuresExplorer } from './_components/access-structures-explorer'

export const metadata: Metadata = {
  title: 'Carte des accès à Otelo',
  description:
    "Structures autorisées à utiliser l'outil d'estimation des besoins en logements Otelo : collectivités, DDT(M), agences d'urbanisme…",
}

// Rendu à la requête : les données sont mises en cache une heure, rien n'est figé au build.
export const dynamic = 'force-dynamic'

const formatDay = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Paris' }).format(new Date(iso))

export default async function CarteDesAccesPage() {
  const data = await getPublicAccessStructures()

  return (
    <div className={fr.cx('fr-container', 'fr-mb-8v')}>
      <h1 className={fr.cx('fr-mb-2w')}>Carte des accès à Otelo</h1>
      <p className={fr.cx('fr-text--lead', 'fr-mb-1w')}>
        Une seule demande d'accès est nécessaire par structure. Vérifiez si la vôtre dispose déjà d'un accès avant d'en déposer une.
      </p>
      <p className={fr.cx('fr-text--sm', 'fr-mb-4w')}>
        Structures dont la demande d'accès a été acceptée, avec le nom et la région indiqués dans leur demande sur Démarches Simplifiées.
        {data?.syncedAt && ` Mise à jour le ${formatDay(data.syncedAt)}.`}
      </p>

      {data && data.structures.length > 0 ? (
        <AccessStructuresExplorer structures={data.structures} />
      ) : (
        <Alert
          className={fr.cx('fr-mb-4w')}
          severity="info"
          title="Carte momentanément indisponible"
          description="La liste des structures autorisées ne peut pas être affichée pour le moment. Réessayez dans quelques minutes."
        />
      )}

      <section className={fr.cx('fr-mt-8w')} aria-labelledby="next-step-title">
        <h2 id="next-step-title" className={fr.cx('fr-h4')}>
          Disposer d'une autorisation d'accès
        </h2>
        <AccessAuthorizationOptions titleAs="h3" trackingAction="carte des acces" showMapLink={false} />
      </section>
    </div>
  )
}
