-- La région d'un compte DREAL est désormais enregistrée sous son nom, celui de `epcis.region_name`,
-- sur lequel filtrent les statistiques de pilotage. Un code INSEE éventuellement saisi à la main
-- est converti ; tout autre valeur courte, inexploitable, est effacée.
UPDATE "users" SET "region" = CASE "region"
  WHEN '01' THEN 'Guadeloupe'
  WHEN '02' THEN 'Martinique'
  WHEN '03' THEN 'Guyane'
  WHEN '04' THEN 'La Réunion'
  WHEN '06' THEN 'Mayotte'
  WHEN '11' THEN 'Île-de-France'
  WHEN '24' THEN 'Centre-Val de Loire'
  WHEN '27' THEN 'Bourgogne-Franche-Comté'
  WHEN '28' THEN 'Normandie'
  WHEN '32' THEN 'Hauts-de-France'
  WHEN '44' THEN 'Grand Est'
  WHEN '52' THEN 'Pays de la Loire'
  WHEN '53' THEN 'Bretagne'
  WHEN '75' THEN 'Nouvelle-Aquitaine'
  WHEN '76' THEN 'Occitanie'
  WHEN '84' THEN 'Auvergne-Rhône-Alpes'
  WHEN '93' THEN 'Provence-Alpes-Côte d''Azur'
  WHEN '94' THEN 'Corse'
  ELSE NULL
END
WHERE "region" IS NOT NULL AND length("region") <= 2;
