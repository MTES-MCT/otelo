/**
 * Présentation d'Otelo affichée avant le premier scénario.
 *
 * Contenu repris de la maquette « Avant de commencer » validée par l'équipe métier. Les fragments
 * HTML sont écrits ici, jamais reçus de l'extérieur : ils sont posés tels quels dans la modale.
 */
export const OTELO_INTRO = {
  title: 'Élaborer un scénario de besoins en logements',
  scenario: {
    title: "Qu'est-ce qu'un scénario Otelo ?",
    description:
      "Un scénario décrit une évolution possible de votre territoire à un horizon donné, par exemple 2040. Il repose sur des hypothèses d'évolution de la population, des ménages et du parc de logements, ainsi que sur les objectifs que vous retenez en matière de politique locale de l'habitat (sur la remobilisation des logements vacants par exemple).",
    result:
      'À partir de ces hypothèses, Otelo estime les besoins en logements supplémentaires, année après année, en distinguant ceux auxquels le parc existant peut répondre et ceux qui nécessitent la construction de logements neufs.',
    note: "Le résultat n'est ni une prévision certaine, ni un objectif de production imposé. Il est propre aux hypothèses retenues dans votre scénario.",
  },
  methodology: {
    title: 'La méthodologie Otelo',
    description:
      'Vous formulez des hypothèses sur les <strong>quatre composantes du besoin en logements</strong>, à partir des données et des propositions de paramétrage intégrées dans Otelo.',
    diagramAlt:
      "Schéma de la méthodologie Otelo. À partir de la situation actuelle du parc (résidences principales, mal-logement, résidences secondaires, logements vacants), vous définissez quatre paramètres : 1. la trajectoire démographique, 2. la résorption du mal-logement, 3. l'évolution des logements vacants et des résidences secondaires, 4. la création et la disparition de logements au sein du bâti existant. Otelo en déduit la situation projetée, dont les logements neufs à construire.",
    diagramLinkLabel: 'Agrandir le schéma',
  },
  resources: {
    title: 'Des ressources pour vous accompagner',
    items: [
      {
        key: 'guide',
        title: 'Guide de prise en main',
        description:
          'Un guide vous accompagne à chaque étape pour comprendre les données, les paramètres et leurs effets sur l’estimation. Vous pouvez le rouvrir à tout moment.',
        href: null,
      },
      {
        key: 'infographie',
        title: 'Infographie',
        description: 'Consultez les données de votre territoire et ses évolutions passées pour éclairer vos choix.',
        href: '/infographies',
      },
      {
        key: 'ressources',
        title: "Centre d'aide et ressources",
        description: 'Approfondissez la méthodologie et consultez la documentation.',
        href: '/aller-plus-loin-methodologie',
      },
    ],
  },
  startLabel: 'Commencer mon scénario',
  laterLabel: 'Plus tard',
} as const
