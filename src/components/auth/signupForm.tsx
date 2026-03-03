import { useState } from 'react'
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
import { authClient } from '@/lib/auth-client'
import { Label } from '../ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { WILAYAS_ALGERIE } from '@/lib/constants/localisations'

const formSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string('Email invalide'),
  wilaya: z.string().min(1, 'La wilaya est requise'),
  phone: z.string().min(10, 'Numéro de téléphone invalide'),
  nin: z.string().length(18, 'Le NIN doit comporter 18 chiffres'), // Format standard Algérie
  password: z
    .string()
    .min(8, 'Le mot de passe doit faire au moins 8 caractères'),
})
export type FormValues = z.infer<typeof formSchema>
export { formSchema }
export interface SignUpFormProps {
  defaultValues?: Partial<FormValues>
  onValuesChange?: (values: FormValues) => void
  onSubmit?: (values: FormValues) => Promise<void>
  className?: string
}

export function SignUpForm({ defaultValues, className }: SignUpFormProps = {}) {
  // Form state management
  const form = useForm({
    defaultValues: {
      name: '',
      email: '',
      wilaya: '',
      phone: '',
      nin: '',
      password: '',
      ...defaultValues,
    },

    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        // CORRECTION : On s'assure que Better-Auth reçoit les champs mappés sur Prisma
        await authClient.signUp.email({
          name: value.name,
          email: value.email,
          password: value.password,
          wilaya: value.wilaya,
          telephone: value.phone,
          nin: value.nin,
          typeRole: 'DEMANDEUR', // Type de rôle pour les demandeurs
          role: 'USER', // Rôle par défaut pour tous les utilisateurs
          fetchOptions: {
            onSuccess: () => {
              toast.success('Compte créé ! Bienvenue sur le portail MADR.')
            },
            onError: (ctx) => {
              toast.error(ctx.error.message || 'Erreur lors de l’inscription')
              console.log(ctx.error.message)
            },
          },
        })
      } catch (error) {
        toast.error('Une erreur est survenue lors de la soumission.')
        console.log(error)
      }
    },
  })

  // Local state for password field enhancements
  const [showPassword, setShowPassword] = useState(false)

  const theme = {
    '--primary': '#18181b',
    '--primary-foreground': '#fafafa',
    '--ring': '#18181b',
    '--radius': '0.3rem',
  } as React.CSSProperties

  return (
    <Card className={cn('w-full max-w-md mx-auto', className)} style={theme}>
      <CardHeader>
        <CardTitle>My New Form</CardTitle>
        <CardDescription>A custom form created with FormSCN</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.handleSubmit()
          }}
          className="space-y-4"
        >
          <form.Field name="name">
            {(field) => (
              <Field>
                <FieldLabel>Nom Complet</FieldLabel>
                <Input
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : 'Please enter a valid nom complet'}
                  </p>
                )}
              </Field>
            )}
          </form.Field>
          <form.Field
            name="email"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : 'Please enter a valid email address'}
                  </p>
                )}
              </Field>
            )}
          />

          <form.Field name="wilaya">
            {(field) => (
              <div className="space-y-2">
                <Label>Wilaya</Label>
                <Select
                  value={field.state.value}
                  onValueChange={(value) => {
                    field.handleChange(value)
                    field.handleBlur() // Mark as touched on change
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
                      <SelectItem key={w.code} value={w.nom_fr}>
                        {w.code} - {w.nom_fr} - {w.nom_ar}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </form.Field>

          <form.Field
            name="phone"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1213 (555) 000-0000"
                  autoComplete="tel"
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : 'Please enter a valid phone number'}
                  </p>
                )}
                <FieldDescription>Min 1 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="nin"
            children={(field) => (
              <Field>
                <FieldLabel htmlFor="nin">Nin</FieldLabel>
                <Input
                  id="nin"
                  type="text"
                  placeholder="Enter nin..."
                  value={field.state.value || ''}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : 'Please enter a valid nin'}
                  </p>
                )}
                <FieldDescription>Min 10 chars</FieldDescription>
              </Field>
            )}
          />

          <form.Field
            name="password"
            children={(field) => (
              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password..."
                    autoComplete="current-password"
                    className="pr-10"
                    value={field.state.value || ''}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                        />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-5 h-5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    )}
                  </button>
                </div>

                {field.state.meta.errors.length > 0 && (
                  <p className="text-sm text-destructive">
                    {typeof field.state.meta.errors[0] === 'string'
                      ? field.state.meta.errors[0]
                      : 'Please enter a valid value'}
                  </p>
                )}
                <FieldDescription>
                  Must be at least 8 characters
                </FieldDescription>
              </Field>
            )}
          />

          <Button
            type="submit"
            className="w-full mt-4"
            disabled={form.state.isSubmitting}
          >
            {form.state.isSubmitting
              ? 'Création du compte...'
              : "S'inscrire au portail"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
