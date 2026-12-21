export type TTestimonial = {
  quote: string
  author: string
  organization: string
}

/** Verbatims d'utilisateurs affichés sur la page d'accueil. La rubrique n'apparaît que si la liste n'est pas vide. */
export const TESTIMONIALS: TTestimonial[] = [
  {
    quote:
      "Pour la révision de notre PLH, Otelo nous a permis de comparer plusieurs scénarios démographiques et d'objectiver le débat avec les élus.",
    author: 'Chargée de mission habitat',
    organization: "Communauté d'agglomération",
  },
  {
    quote:
      "Nous avons calé les objectifs de production de logements du SCoT sur une méthode partagée avec les services de l'État, ce qui a nettement simplifié les échanges.",
    author: "Directeur d'un syndicat mixte",
    organization: 'Structure porteuse de SCoT',
  },
  {
    quote:
      "Lors de l'élaboration des PLUi, Otelo nous donne une base commune pour discuter des besoins en logements avec les collectivités.",
    author: 'Chargé de planification',
    organization: 'DDT',
  },
]
