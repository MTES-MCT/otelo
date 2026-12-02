-- Présentation d'Otelo vue par le compte, jusqu'ici suivie dans le stockage local du navigateur.
ALTER TABLE "users" ADD COLUMN "welcome_seen_at" TIMESTAMP(3);

-- Le didacticiel obligatoire ne démarre qu'après la présentation : un compte qui l'a terminé l'a vue.
UPDATE "users" SET "welcome_seen_at" = "tutorial_completed_at" WHERE "tutorial_completed_at" IS NOT NULL;
