export type SousDomaineDict = {
  [key: string]: string[]
}
export const CATEGORIES_CREDIT = [
  { id: 'RFIG', nom: 'RFIG' },
  { id: 'ETTAHADI', nom: 'ETTAHADI' },
]
export const CAT_CREDITS_RFIG = [
  { id: 'CAMPAGNE', nom: 'Crédit Campagne (Individuel)' },
  { id: 'FEDERATIF', nom: 'Crédit Fédératif (Intégration)' },
]

export const SOUS_DOMAINES_RFIG: SousDomaineDict = {
  // Clé correspond à l'ID CAMPAGNE
  CAMPAGNE: [
    'Céréaliculture (Semences/Engrais)',
    'Élevage (Alimentation/Vétérinaire)',
    'Maraîchage et Phytosanitaire',
    'Travaux de Moisson-battage',
  ],
  // Clé correspond à l'ID FEDERATIF
  FEDERATIF: [
    'Filière Lait (Collecte/Transformation)',
    'Filière Tomate Industrielle',
    'Filière Dattes (Exportation)',
    'Filière Viandes',
    'Production de céréales ',
    'Production de semences de pomme de terre',
    'Unités de fabrication de pâtes alimentaires et couscous',
    'Conditionnement et exportation des dattes',
    'Production d’olive de table et d’huile d’olive',
    'Production de miel',
    'Production de produits de terroirs',
    'Création d’unités d’élevages et centres d’engraissement',
    'Insémination artificielle et transfert d’embryons',
    'Abattage avicole et découpe',
    'Commercialisation',
    'Stockage',
    'conditionnement et valorisation des produits agricoles',
    'Production et distribution de petits outillages agricoles',
    'Irrigation',
    'Serres agricoles',
  ],
}

export const CATEGORIES_CREDIT_ETTAHADI = [
  { id: 'MECANISATION', nom: 'Matériel et Mécanisation' },
  { id: 'IRRIGATION', nom: 'Systèmes d’Irrigation' },
  { id: 'AGROIND', nom: 'agro-industrielles' },
]

export const SOUS_DOMAINES_ETTAHADI: SousDomaineDict = {
  MECANISATION: [
    'Tracteurs',
    'Moissonneuses',
    'Semoirs',
    'Moissonneuse-Batteuse',
    "Pivot d'irrigation",
  ],
  IRRIGATION: ['Forage', 'Pivots', 'Goutte-à-goutte'],
  AGROIND: ['Minoterie', 'Conditionnement', 'Chambre Froide'],
}
