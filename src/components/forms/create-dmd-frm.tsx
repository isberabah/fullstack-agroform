import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useTransition } from 'react'
import { motion } from 'motion/react'

import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

import { Input } from '@/components/ui/input'

import {
  COMMUNES_PAR_WILAYA,
  WILAYAS_ALGERIE,
} from '@/lib/constants/localisations'
//import { CATEGORIES_CREDIT, SOUS_DOMAINES } from '@/lib/constants'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { ClientOnlyMap } from '@/components/map/client-only-wrapper'

import {
  Briefcase,
  Calendar,
  Check,
  DollarSign,
  Landmark,
  MapPin,
  Wallet,
} from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CAT_CREDITS_RFIG,
  CATEGORIES_CREDIT_ETTAHADI,
  SOUS_DOMAINES_ETTAHADI,
  SOUS_DOMAINES_RFIG,
  CATEGORIES_CREDIT,
} from '@/lib/constants/creditConstants'
import { createDemande } from '@/data/demandesActions'
import { toast } from 'sonner'
import { AnimatedCircle } from '../AnimatedCircle'

const formSchema = z.object({
  typeCredit: z.enum(['RFIG', 'ETTAHADI']),
  categorieCredit: z.enum([
    'CAMPAGNE',
    'FEDERATIF',
    'MECANISATION',
    'IRRIGATION',
  ]),
  sousDomaine: z.string().min(1, 'Sous Domaine is required'),
  montantDemande: z.string().min(1, 'Montant Demande is required'),
  dureeMois: z.string().min(1, 'Duree Mois is required'),
  typeDemandeur: z.enum(['PHYSIQUE', 'MORALE']),
  wilaya: z.string().min(1, 'Wilaya is required'),
  commune: z.string().min(1, 'Commune is required'),
  lieuDit: z.string().min(1, 'Lieu Dit is required'),
  latitude: z.string().or(z.literal('')),
  longitude: z.string().or(z.literal('')),
  numCarteFellah: z.string().or(z.literal('')),
  registreCom: z.string().or(z.literal('')),
})

export type FormValues = z.infer<typeof formSchema>
export { formSchema }
export interface DemandeFormProps {
  defaultValues?: Partial<FormValues>
  onValuesChange?: (values: FormValues) => void
  onSubmit?: (values: FormValues) => Promise<void>
  className?: string
}

export function DemandeFormComponent({ defaultValues }: DemandeFormProps = {}) {
  const [isPending, startTransition] = useTransition()

  const form = useForm({
    defaultValues: {
      typeCredit: 'RFIG' as const,
      categorieCredit: 'CAMPAGNE' as const,
      sousDomaine: 'Sous Domaine 1' as const,
      montantDemande: '',
      dureeMois: '',
      typeDemandeur: 'PHYSIQUE' as const,
      wilaya: '',
      commune: '',
      lieuDit: '',
      latitude: '',
      longitude: '',
      numCarteFellah: '',
      registreCom: '',
      ...defaultValues,
    },
    validators: {
      onSubmit: ({ value }) => {
        const result = formSchema.safeParse(value)
        if (!result.success) {
          // On retourne l'erreur formatée pour TanStack Form
          return result.error.message
        }
        return null
      },
    },
    onSubmit: async ({ value }) => {
      startTransition(async () => {
        try {
          // Convertissez ici les strings en nombres avant d'envoyer à la Server Action Prisma
          const dataForPrisma = {
            ...value,
            montantDemande: value.montantDemande
              ? parseFloat(value.montantDemande)
              : 0,
            dureeMois: value.dureeMois ? parseInt(value.dureeMois) : 0,
            latitude: value.latitude ? parseFloat(value.latitude) : 0,
            longitude: value.longitude ? parseFloat(value.longitude) : 0,
          }
          await createDemande({ data: dataForPrisma })
          toast.success('Demande envoyée avec succès au ministère')
          console.log('Demande envoyée avec succès au ministère')
          console.log(value)
        } catch (error) {
          console.error("Erreur lors de l'envoi :", error)
        }
      })
    },
  })

  const { isSubmitSuccessful } = form.state
  if (isSubmitSuccessful) {
    return (
      <div className="p-2 sm:p-5 md:p-8 w-full  gap-2 ">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, stiffness: 300, damping: 25 }}
          className="h-full py-6 px-3"
        >
          <motion.div
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 0.3,
              type: 'spring',
              stiffness: 500,
              damping: 15,
            }}
            className="mb-4 flex justify-center  rounded-full w-fit mx-auto p-2"
          >
            <Check className="size-8" />
          </motion.div>
          <h2 className="text-center text-2xl text-pretty font-bold mb-2">
            شكرًا لك. .
          </h2>
          <p className="text-center text-lg text-pretty text-muted-foreground">
            تم إرسال النموذج بنجاح، وسنتواصل معك قريبًا.{' '}
          </p>
        </motion.div>
      </div>
    )
  }
  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-background">
      <div className="w-full lg:w-1/2 overflow-y-auto border-r">
        <div className="max-w-full mx-auto py-4 px-2">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
            className="space-y-12"
          >
            <div>
              <div className="sticky top-0 z-10 bg-background/90 backdrop-blur-sm py-4 mb-3 border-b">
                <h1 className=" font-extrabold text-3xl tracking-tight col-span-full pb-4">
                  Demande de crédit agricole
                </h1>
              </div>

              {/* --- SECTION 1 : INFORMATIONS SUR LE CRÉDIT --- */}
              <section className="space-y-6">
                <div className="flex items-center gap-2">
                  <AnimatedCircle>
                    <h3 className="text-lg font-bold">1</h3>
                  </AnimatedCircle>
                  <h3 className="font-bold text-2xl tracking-tight text-primary">
                    Nature du Financement
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <form.Field name="typeCredit">
                    {(field) => (
                      <div>
                        <Label className="text-base mb-4">
                          Sélectionnez le type de crédit
                        </Label>
                        <RadioGroup
                          value={field.state.value}
                          onValueChange={(value) => {
                            field.handleChange(value as any)
                            form.setFieldValue('categorieCredit', 'CAMPAGNE') // Réinitialiser la catégorie à une valeur par défaut
                            form.setFieldValue('sousDomaine', '')
                          }}
                        >
                          {CATEGORIES_CREDIT.map((type: any) => (
                            <div
                              key={type.id}
                              className="flex items-center gap-4 transition-colors"
                            >
                              <RadioGroupItem value={type.id} id={type.id} />
                              <Label
                                htmlFor={type.id}
                                className="cursor-pointer ml-2"
                              >
                                {type.nom}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    )}
                  </form.Field>

                  <form.Subscribe selector={(state) => state.values.typeCredit}>
                    {(typeCredit) => (
                      <>
                        {typeCredit === 'RFIG' ? (
                          <form.Field name="categorieCredit">
                            {(field) => (
                              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                <Label>Catégourie de Crédit RFIG</Label>
                                <Select
                                  value={field.state.value}
                                  onValueChange={(v) =>
                                    field.handleChange(v as any)
                                  }
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {CAT_CREDITS_RFIG.map((type: any) => (
                                      <SelectItem key={type.id} value={type.id}>
                                        {type.nom}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                          </form.Field>
                        ) : (
                          <form.Field name="categorieCredit">
                            {(field) => (
                              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                <Label>Catégorie crédit ETTAHADI</Label>
                                <Select
                                  value={field.state.value}
                                  onValueChange={(v) =>
                                    field.handleChange(v as any)
                                  }
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {CATEGORIES_CREDIT_ETTAHADI.map(
                                      (type: any) => (
                                        <SelectItem
                                          key={type.id}
                                          value={type.id}
                                        >
                                          {type.nom}
                                        </SelectItem>
                                      ),
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            )}
                          </form.Field>
                        )}
                      </>
                    )}
                  </form.Subscribe>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {/* Catégorie / Branche (Dynamique) */}
                  <form.Subscribe
                    selector={(state) => [
                      state.values.typeCredit,
                      state.values.categorieCredit,
                    ]}
                  >
                    {([typeCredit, catCredit]) => {
                      const dict =
                        typeCredit === 'RFIG'
                          ? SOUS_DOMAINES_RFIG
                          : SOUS_DOMAINES_ETTAHADI
                      const options = dict[catCredit as keyof typeof dict] || []

                      return (
                        <form.Field name="sousDomaine">
                          {(field) => (
                            <div className="space-y-2">
                              <Label>Domaine d'Activité / Filière</Label>
                              <Select
                                disabled={!catCredit}
                                value={field.state.value}
                                onValueChange={(val) => {
                                  field.handleChange(val)
                                }}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue
                                    placeholder={
                                      catCredit
                                        ? 'Sélectionner une la sous catégorie'
                                        : "Choisissez d'abord le type de crédit"
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {options.map((sd: string) => (
                                    <SelectItem key={sd} value={sd}>
                                      {sd}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </form.Field>
                      )
                    }}
                  </form.Subscribe>
                </div>
              </section>

              {/* --- SECTION 2 : INFORMATIONS SUR LE DEMANDEUR --- */}
              <section className="space-y-6 pt-6">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'relative inline-flex items-center justify-center',
                      'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
                      'bg-primary text-primary-foreground font-medium shadow-sm',
                    )}
                  >
                    <h3 className="text-lg font-bold">2</h3>
                  </span>
                  <h3 className="font-bold text-2xl tracking-tight text-primary">
                    Profil du Demandeur
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <form.Field name="typeDemandeur">
                    {(field) => (
                      <div className="space-y-2">
                        <Label>Nature juridique</Label>
                        <Select
                          value={field.state.value}
                          onValueChange={(v) => field.handleChange(v as any)}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PHYSIQUE">
                              Agriculteur Individuel (Personne Physique)
                            </SelectItem>
                            <SelectItem value="MORALE">
                              Entreprise / Coopérative (Personne Morale)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </form.Field>

                  {/* Champs conditionnels Fellah / RC */}
                  <form.Subscribe
                    selector={(state) => state.values.typeDemandeur}
                  >
                    {(typeDemandeur) => (
                      <>
                        {typeDemandeur === 'PHYSIQUE' ? (
                          <form.Field name="numCarteFellah">
                            {(field) => (
                              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                <Label>
                                  N° Carte de Fellah (Délivrée par la Chambre
                                  d'Agriculture)
                                </Label>
                                <Input
                                  placeholder="Ex: 16-2024-88542"
                                  value={field.state.value}
                                  onChange={(e) =>
                                    field.handleChange(e.target.value)
                                  }
                                />
                              </div>
                            )}
                          </form.Field>
                        ) : (
                          <form.Field name="registreCom">
                            {(field) => (
                              <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                                <Label>N° Registre de Commerce (RC)</Label>
                                <Input
                                  placeholder="Ex: 16/00-1234567 A 23"
                                  value={field.state.value}
                                  onChange={(e) =>
                                    field.handleChange(e.target.value)
                                  }
                                />
                              </div>
                            )}
                          </form.Field>
                        )}
                      </>
                    )}
                  </form.Subscribe>
                </div>
              </section>
              {/* --- SECTION 3 : Localisation de l'Exploitation --- */}
              <section className="space-y-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'relative inline-flex items-center justify-center',
                      'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
                      'bg-primary text-primary-foreground font-medium shadow-sm',
                    )}
                  >
                    <h3 className="text-lg font-bold">3</h3>
                  </span>
                  <h3 className="font-bold text-2xl tracking-tight text-primary">
                    Localisation de l'Exploitation
                  </h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-1 gap-6">
                  <form.Field name="wilaya">
                    {(field) => (
                      <div className="space-y-2">
                        <Label>Wilaya</Label>
                        <Select
                          value={field.state.value}
                          onValueChange={(value) => {
                            field.handleChange(value)
                            // Réinitialiser la commune quand la wilaya change
                            form.setFieldValue('commune', '')
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue
                              placeholder="Sélectionnez la wilaya"
                              className="text-xl font-semibold"
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {WILAYAS_ALGERIE.map((w) => (
                              <SelectItem
                                key={w.code}
                                value={w.code.toString()}
                              >
                                {w.code} - {w.nom_fr} - {w.nom_ar}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </form.Field>

                  <form.Subscribe
                    selector={(state) => state.values.wilaya} // S'abonne uniquement à la wilaya
                    children={(selectedWilaya) => (
                      <form.Field
                        name="commune"
                        children={(field) => (
                          <div className="space-y-2">
                            <label className="text-sm font-medium">
                              Commune
                            </label>
                            <Select
                              disabled={!selectedWilaya}
                              onValueChange={field.handleChange}
                              value={field.state.value}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue
                                  placeholder={
                                    selectedWilaya
                                      ? 'Choisir une commune'
                                      : "Sélectionnez une wilaya d'abord"
                                  }
                                />
                              </SelectTrigger>
                              <SelectContent>
                                {(
                                  COMMUNES_PAR_WILAYA[selectedWilaya] || []
                                ).map((commune) => (
                                  <SelectItem key={commune} value={commune}>
                                    {commune}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      />
                    )}
                  />
                </div>
              </section>
              {/* --- SECTION 4 :  Lieu-dit / Nom de l'exploitation --- */}
              <section className="space-y-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'relative inline-flex items-center justify-center',
                      'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
                      'bg-primary text-primary-foreground font-medium shadow-sm',
                    )}
                  >
                    <h3 className="text-lg font-bold">4</h3>
                  </span>
                  <h3 className="font-bold text-2xl tracking-tight text-primary">
                    Lieu-dit / Nom de l'exploitation
                  </h3>
                </div>

                <div className="gap-6">
                  <form.Field name="lieuDit">
                    {(field) => (
                      <div className="space-y-2">
                        <Label>Lieu-dit </Label>
                        <Input
                          placeholder="Indication pour l'agent DSA (ex: Domaine n°5)"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          className="w-full"
                        />
                        {field.state.meta.errors && (
                          <p className="text-xs text-destructive">
                            {field.state.meta.errors.join(', ')}
                          </p>
                        )}
                      </div>
                    )}
                  </form.Field>
                </div>

                {/* --- SECTION 5 : Information géographique --- */}
                <section className="space-y-6 pt-6 border-t">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'relative inline-flex items-center justify-center',
                        'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
                        'bg-primary text-primary-foreground font-medium shadow-sm',
                      )}
                    >
                      <h3 className="text-lg font-bold">5</h3>
                    </span>
                    <h3 className="font-bold text-2xl tracking-tight text-primary">
                      L'information géographique (IG)
                    </h3>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Cliquez sur la carte pour définir la position de
                      l'exploitation
                    </Label>

                    <div className="h-80 border rounded-lg overflow-hidden bg-muted">
                      {/* On écoute les changements de lat/lng pour mettre à jour la carte */}
                      <form.Subscribe
                        selector={(state) => [
                          state.values.latitude,
                          state.values.longitude,
                        ]}
                      >
                        {([lat, lng]) => (
                          <ClientOnlyMap
                            lat={lat ? parseFloat(lat as string) : null}
                            lng={lng ? parseFloat(lng as string) : null}
                            onLocationSelect={(newLat, newLng) => {
                              // Mise à jour synchronisée des deux champs dans TanStack Form
                              form.setFieldValue('latitude', newLat.toString())
                              form.setFieldValue('longitude', newLng.toString())
                            }}
                          />
                        )}
                      </form.Subscribe>
                    </div>

                    {/* Affichage des coordonnées sous la carte */}
                    <form.Subscribe
                      selector={(state) => [
                        state.values.latitude,
                        state.values.longitude,
                      ]}
                    >
                      {([lat, lng]) => (
                        <div className="flex gap-4 px-1">
                          <p className="text-[10px] text-muted-foreground italic">
                            Latitude:{' '}
                            <span className="font-mono text-primary">
                              {lat
                                ? parseFloat(lat as string).toFixed(6)
                                : 'Non définie'}
                            </span>
                          </p>
                          <p className="text-[10px] text-muted-foreground italic">
                            Longitude:{' '}
                            <span className="font-mono text-primary">
                              {lng
                                ? parseFloat(lng as string).toFixed(6)
                                : 'Non définie'}
                            </span>
                          </p>
                        </div>
                      )}
                    </form.Subscribe>
                  </div>
                </section>
              </section>
              {/* --- SECTION 6 :  Information finoncier --- */}
              <section className="space-y-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'relative inline-flex items-center justify-center',
                      'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
                      'bg-primary text-primary-foreground font-medium shadow-sm',
                    )}
                  >
                    <h3 className="text-lg font-bold">6</h3>
                  </span>
                  <h3 className="font-bold text-2xl tracking-tight text-primary">
                    L'information financière
                  </h3>
                </div>

                <form.Field name="montantDemande">
                  {(field) => (
                    <div className="space-y-2">
                      <Label>Montant Sollicité (Dinars Algériens)</Label>
                      <div className="relative">
                        <Input
                          type="number"
                          className="pl-9"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                        <DollarSign className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                      </div>
                    </div>
                  )}
                </form.Field>

                <form.Field name="dureeMois">
                  {(field) => (
                    <div className="space-y-2">
                      <Label>Durée du crédit (Nombre de mois)</Label>
                      <div className="relative">
                        <Input
                          type="number"
                          className="pl-9"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                        <Calendar className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                      </div>
                    </div>
                  )}
                </form.Field>
              </section>

              {/* --- ACTIONS --- */}
              <div className="flex justify-end items-center pt-8 border-t">
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full sm:w-auto"
                      disabled={isSubmitting}
                    >
                      {isSubmitting
                        ? 'Envoi en cours...'
                        : 'Soumettre la demande'}
                    </Button>
                  )}
                </form.Subscribe>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/*----------------------- Volé  Récapulatif -------------------------------------------*/}

      {/* COLONNE DROITE : RÉCAPITULATIF (FIXE / STICKY) */}

      <div className="hidden lg:flex lg:w-1/2 bg-muted/20 p-8 justify-center border-l">
        {/* AJOUT : Conteneur de carte sticky avec hauteur calculée */}
        <div className="w-full max-w-full sticky top-0 h-fit max-h-[calc(100vh-64px)] flex flex-col bg-card text-card-foreground rounded-2xl border shadow-xl overflow-hidden ring-1 ring-border">
          {/* Header (Fait partie du conteneur fixe) */}
          <div className="p-5 border-b bg-muted/30">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Check className="size-5 text-primary" />
                Récapitulatif complet
              </h3>
              <form.Subscribe
                selector={(state: any) => state.values.typeCredit}
              >
                {(typeCredit) => (
                  <Badge
                    variant="outline"
                    className={cn(
                      'font-mono uppercase transition-colors',
                      typeCredit === 'ETTAHADI'
                        ? 'border-orange-500 text-orange-600 '
                        : 'border-primary text-primary ',
                    )}
                  >
                    {typeCredit ? `CRÉDIT ${typeCredit}` : 'DEMANDE RFIG'}
                  </Badge>
                )}
              </form.Subscribe>
            </div>
          </div>

          {/* Zone scrollable interne du récapitulatif */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
            <form.Subscribe selector={(state: any) => state.values}>
              {(values: any) => (
                <>
                  {/* SECTION 1: APERÇU LOCALISATION (IMAGE) */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <MapPin className="size-3" /> Emplacement du projet
                    </h4>

                    <div className="h-44 w-full rounded-xl border bg-muted relative overflow-hidden group shadow-sm">
                      {values.latitude && values.longitude ? (
                        <img
                          src={`https://maps.geoapify.com/v1/staticmap?style=osm-carto&width=600&height=400&center=lonlat:${values.longitude},${values.latitude}&zoom=16&marker=lonlat:${values.longitude},${values.latitude};color:%23ff0000;size:42;text:1&scaleFactor=2&apiKey=25d9f0f45bbe40c1a127c203a712ac23`}
                          alt="Carte de localisation"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          width={600}
                          height={400}
                        />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground bg-secondary/20">
                          <MapPin className="size-8 opacity-20 mb-2" />
                          <p className="text-[10px] uppercase font-bold tracking-tighter">
                            Coordonnées manquantes
                          </p>
                        </div>
                      )}

                      {/* Overlay dégradé pour le style */}
                      <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent pointer-events-none" />

                      <div className="absolute bottom-3 left-3 justify-between">
                        <Badge
                          variant="secondary"
                          className="bg-background/80 backdrop-blur-md text-[9px] border-none shadow-lg"
                        >
                          {values.latitude && values.longitude ? (
                            <>
                              {(parseFloat(values.latitude) || 0).toFixed(4)} ,
                              {(parseFloat(values.longitude) || 0).toFixed(4)}
                            </>
                          ) : (
                            'Coordonnées manquantes'
                          )}
                        </Badge>
                        <a
                          href={`https://www.google.com/maps?q=${values.latitude},${values.longitude}`}
                          target="_blank"
                          className="absolute top-3 right-3 p-2 bg-background/50 backdrop-blur-md rounded-full hover:bg-background transition-colors"
                        >
                          <Landmark className="size-3 text-primary" />
                        </a>
                      </div>
                    </div>
                  </div>
                  {/* SECTION : Localisation du projet */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Wallet className="size-3" /> Localisation du projet
                    </h4>
                    <div className="p-4 rounded-xl border bg-primary/2 border-primary/10 space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-muted-foreground">
                          Wilaya
                        </span>
                        <span className="text-2xl font-black">
                          {values.wilaya || '—'}
                        </span>
                      </div>
                      <Separator className="opacity-50" />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Commune</span>
                        <span className="font-bold">
                          {values.commune || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Profile demansreur */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Wallet className="size-3" /> Profil du Demandeur
                    </h4>
                    <div className="p-4 rounded-xl border bg-primary/2 border-primary/10 space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-muted-foreground">
                          Nateur juridique
                        </span>
                        <span className="text-xl font-black">
                          {values.typeDemandeur === 'PHYSIQUE'
                            ? 'Personne Physique'
                            : 'Personne Morale'}
                        </span>
                      </div>
                      <Separator className="opacity-50" />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          {values.typeDemandeur === 'PHYSIQUE'
                            ? 'N° Carte de Fellah'
                            : 'N° Registre de Commerce'}
                        </span>
                        <span className="font-bold">
                          {values.typeDemandeur === 'PHYSIQUE'
                            ? values.numCarteFellah || '—'
                            : values.registreCom || '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: FINANCES */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Wallet className="size-3" /> Engagement Financier
                    </h4>
                    <div className="p-4 rounded-xl border bg-primary/2 border-primary/10 space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-muted-foreground">
                          Montant total
                        </span>
                        <span className="text-2xl font-black">
                          {new Intl.NumberFormat('fr-DZ', {
                            style: 'currency',
                            currency: 'DZD',
                            maximumFractionDigits: 0,
                          }).format(values.montantDemande)}
                        </span>
                      </div>
                      <Separator className="opacity-50" />
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Remboursement
                        </span>
                        <span className="font-bold">
                          {values.dureeMois} Mois
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: ACTIVITÉ */}
                  <div className="space-y-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-widesttext-muted-foreground flex items-center gap-2">
                      <Briefcase className="size-3" /> Investissement
                    </h4>
                    <div className="space-y-2 bg-muted/10 p-3 rounded-lg border border-dashed">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Catégorie:
                        </span>
                        <span className="font-semibold">
                          {values.categorieCredit || '—'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Domaine:</span>
                        <span className="font-semibold text-right max-w-45">
                          {values.sousDomaine || '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </form.Subscribe>
          </div>

          {/* Footer informatif discret */}
          <div className="p-4 bg-muted/20 border-t text-[10px] text-muted-foreground text-center italic">
            Vérifiez les données avant la soumission finale.
          </div>
        </div>
      </div>
    </div>
  )
}
