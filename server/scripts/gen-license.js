#!/usr/bin/env node
import 'node:process'
import { signLicense } from '../lib/license.js'

if (!process.env.LICENSE_SECRET) {
  console.error('Run with `node --env-file=.env server/scripts/gen-license.js ...`')
  process.exit(1)
}

const args = Object.fromEntries(
  process.argv.slice(2).flatMap(a => {
    const m = a.match(/^--([^=]+)=(.*)$/)
    return m ? [[m[1], m[2]]] : []
  }),
)

const tier = args.tier || 'pro'
const email = args.email || 'customer@example.com'
const days = Number(args.days) || (tier === 'pro' ? 30 : undefined)

if (!['pro', 'lifetime'].includes(tier)) {
  console.error('Invalid tier. Use --tier=pro or --tier=lifetime')
  process.exit(1)
}

const token = signLicense({ tier, email, days })

console.log('\nGenerated License')
console.log('─'.repeat(50))
console.log(`Tier:    ${tier}`)
console.log(`Email:   ${email}`)
if (days && tier === 'pro') console.log(`Expires: ${days} days from now`)
else console.log('Expires: never (lifetime)')
console.log('\nActivation Code:')
console.log(token)
console.log('\nUsage:')
console.log('  npm run gen-license -- --tier=pro --email=user@x.com --days=30')
console.log('  npm run gen-license -- --tier=lifetime --email=user@x.com\n')
