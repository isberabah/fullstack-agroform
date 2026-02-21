import z from "zod";

export const createDemandeSchema = z.object({
  typeCredit: z.enum(['RFIG', 'ETTAHADI']),
  categorieCredit: z.enum([
    'CAMPAGNE',
    'FEDERATIF',
    'MECANISATION',
    'IRRIGATION',
  ]),
  sousDomaine: z.string().min(1, 'Requis'),
  montantDemande: z
    .number()
    .min(1000, 'Le montant est trop faible')
    .max(50000000000, 'Le montant dépasse la limite autorisée (100M DA)'), // Augmenté à 10 milliards

  dureeMois: z.number().int().positive(),
  typeDemandeur: z.enum(['PHYSIQUE', 'MORALE']),
  wilaya: z.string().min(1, 'Requis'),
  commune: z.string().min(1, 'Requis'),
  lieuDit: z.string().min(3).max(100),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  numCarteFellah: z.string().optional(),
  registreCom: z.string().optional(),
})
