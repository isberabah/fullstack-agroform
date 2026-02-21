import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { prisma } from '@/db'

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: 'string',
        options: ['USER', 'ADMIN', 'AGENT_DSA', 'AGENT_BADR'],
        default: 'USER',
      },
      typeRole: {
        type: 'string',
        options: ['DEMANDEUR', 'AGENT_DSA', 'AGENT_BADR', 'ADMIN'],
        default: 'DEMANDEUR',
      },
      wilaya: {
        type: 'string',
        optional: true,
        default: 'wILAYA_NON_DEFINIE',
      },
      nin: {
        type: 'string',
        optional: true,
        default: 'NIN_NON_DEFINI',
      },
      telephone: {
        type: 'string',
        optional: true,
        default: 'TELEPHONE_NON_DEFINI',
      },
    },
  },
  plugins: [tanstackStartCookies()],
})
