export interface PageInfo {
  hasPreviousPage: boolean
  hasNextPage: boolean
  startCursor: string
  endCursor: string
}

export interface Usager {
  email: string
}

export interface TextChamp {
  id: string
  label: string
  value: string
}

export interface RepetitionChamp {
  id: string
  label: string
  champs: TextChamp[]
}

export interface Champ {
  id: string
  label: string
  value?: string
  /** Valeur textuelle commune à tous les types de champ (notamment les listes déroulantes, sans `value` texte). */
  stringValue?: string | null
  champs?: TextChamp[]
}

export interface DossierNode {
  id: string
  number?: number
  state: string
  dateTraitement?: string | null
  dateDepot: string
  dateDerniereModification: string
  usager: Usager
  champs: Champ[]
}

export interface DossiersResponse {
  pageInfo: PageInfo
  nodes: DossierNode[]
}

export interface Demarche {
  id: string
  title: string
  dossiers: DossiersResponse
}

export interface GraphQLResponse {
  data: {
    demarche: Demarche
  }
}
