import { cn } from '@/lib/utils'

export function AnimatedCircle({ children }: { children?: React.ReactNode }) {
  return (
    <span className={cn('relative flex h-10 w-10')}>
      {/* L'effet de pulsation (cercle qui s'étend en arrière-plan) */}


      {/* Le cercle principal avec bordure */}
      <span
        className={cn(
          'relative inline-flex items-center justify-center',
          'h-10 w-10 rounded-full border-2 border-background', // Bordure de 2px
          'bg-primary text-primary-foreground font-medium shadow-sm',
        )}
      >
        {children}
      </span>
    </span>
  )
}
