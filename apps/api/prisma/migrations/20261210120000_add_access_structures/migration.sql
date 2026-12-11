-- Structures autorisées à utiliser Otelo, lues dans les dossiers acceptés de Démarches Simplifiées, pour la carte publique des accès.
CREATE TYPE "AccessStructureNature" AS ENUM ('COLLECTIVITE', 'ETAT', 'AGENCE_URBANISME', 'EPF', 'BAILLEUR_SOCIAL', 'AUTRE');

CREATE TABLE "access_structures" (
    "dossier_number" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "nature" "AccessStructureNature" NOT NULL,
    "region_code" TEXT,
    "accepted_at" TIMESTAMP(3),
    "synced_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "access_structures_pkey" PRIMARY KEY ("dossier_number")
);
