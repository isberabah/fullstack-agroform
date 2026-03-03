import { useForm } from '@tanstack/react-form'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Field,
  FieldLabel,
  FieldError,
  FieldDescription,
} from '@/components/ui/field'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { createDemande } from '@/data/demandesActions'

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

export function DemandeForm({
  defaultValues,
  className,
}: DemandeFormProps = {}) {
  // Form state management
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
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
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
      toast.success('Form submitted successfully')
      console.log(value)
    },
  })

  return (
    <Card className={cn('w-full max-w-5xl mx-auto', className)}>
      <CardHeader>
        <CardTitle>My New Form</CardTitle>
        <CardDescription>A custom form created with FormSCN</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
          className="space-y-1"
        >
          <form.Field
            name="typeCredit"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="typeCredit">Type Credit</FieldLabel>
                <Select
                  value={field.state.value || ''}
                  onValueChange={(value) =>
                    field.handleChange(() => value as 'RFIG' | 'ETTAHADI')
                  }
                >
                  <SelectTrigger id="typeCredit">
                    <SelectValue placeholder="Enter type credit..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RFIG">RFIG</SelectItem>
                    <SelectItem value="ETTAHADI">ETTAHADI</SelectItem>
                  </SelectContent>
                </Select>
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="categorieCredit"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="categorieCredit">
                  Categorie Credit
                </FieldLabel>
                <Select
                  value={field.state.value || ''}
                  onValueChange={(value) =>
                    field.handleChange(
                      () =>
                        value as
                          | 'CAMPAGNE'
                          | 'FEDERATIF'
                          | 'MECANISATION'
                          | 'IRRIGATION',
                    )
                  }
                >
                  <SelectTrigger id="categorieCredit">
                    <SelectValue placeholder="Enter categorie credit..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CAMPAGNE">CAMPAGNE</SelectItem>
                    <SelectItem value="FEDERATIF">FEDERATIF</SelectItem>
                    <SelectItem value="MECANISATION">
                      MECANISATION
                    </SelectItem>
                    <SelectItem value="IRRIGATION">
                      IRRIGATION
                    </SelectItem>
                  </SelectContent>
                </Select>
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="sousDomaine"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="sousDomaine">Sous Domaine</FieldLabel>
                <Input
                  id="sousDomaine"
                  type="text"
                  placeholder="Enter sous domaine..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
                <FieldDescription>Min 1 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="montantDemande"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="montantDemande">
                  Montant Demande
                </FieldLabel>
                <Input
                  id="montantDemande"
                  type="text"
                  placeholder="Enter montant demande..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
                <FieldDescription>
                  Min 1000 chars • Max 50000000000 chars
                </FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="dureeMois"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="dureeMois">Duree Mois</FieldLabel>
                <Input
                  id="dureeMois"
                  type="number"
                  placeholder="0"
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="typeDemandeur"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="typeDemandeur">Type Demandeur</FieldLabel>
                <Select
                  value={field.state.value || ''}
                  onValueChange={(value) =>
                    field.handleChange(() => value as 'PHYSIQUE' | 'MORALE')
                  }
                >
                  <SelectTrigger id="typeDemandeur">
                    <SelectValue placeholder="Enter type demandeur..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PHYSIQUE">PHYSIQUE</SelectItem>
                    <SelectItem value="MORALE">MORALE</SelectItem>
                  </SelectContent>
                </Select>
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="wilaya"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="wilaya">Wilaya</FieldLabel>
                <Input
                  id="wilaya"
                  type="text"
                  placeholder="Enter wilaya..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
                <FieldDescription>Min 1 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="commune"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="commune">Commune</FieldLabel>
                <Input
                  id="commune"
                  type="text"
                  placeholder="Enter commune..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
                <FieldDescription>Min 1 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="lieuDit"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="lieuDit">Lieu Dit</FieldLabel>
                <Input
                  id="lieuDit"
                  type="text"
                  placeholder="Enter lieu dit..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
                <FieldDescription>Min 3 chars • Max 100 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="latitude"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="latitude">Latitude</FieldLabel>
                <Input
                  id="latitude"
                  type="number"
                  placeholder="0"
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="longitude"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="longitude">Longitude</FieldLabel>
                <Input
                  id="longitude"
                  type="number"
                  placeholder="0"
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="numCarteFellah"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="numCarteFellah">
                  Num Carte Fellah
                </FieldLabel>
                <Input
                  id="numCarteFellah"
                  type="text"
                  placeholder="Enter num carte fellah..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field
            name="registreCom"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="registreCom">Registre Com</FieldLabel>
                <Input
                  id="registreCom"
                  type="text"
                  placeholder="Enter registre com..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : field.state.meta.errors[0]?.message}
                  </p>
                )}
              </Field>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            disabled={form.state.isSubmitting}
          >
            {form.state.isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
