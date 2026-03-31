import { PrismaClient } from '@prisma/client'
import { neetcode150 } from '../lib/seed-data-full'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  const defaultPeople = ['A', 'B', 'C']
  
  for (const name of defaultPeople) {
    await prisma.person.upsert({
      where: { name },
      update: {},
      create: {
        name,
        isActive: true,
      },
    })
  }
  console.log(`Created ${defaultPeople.length} default people`)

  const uniqueQuestions = Array.from(
    new Map(neetcode150.map(q => [q.url, q])).values()
  )

  let solvedCount = 0
  for (const question of neetcode150) {
    await prisma.question.upsert({
      where: { url: question.url },
      update: {},
      create: {
        title: question.title,
        url: question.url,
        category: question.category,
        difficulty: question.difficulty as any,
        sourceOrder: question.order,
        poolStatus: solvedCount < 5 ? 'SOLVED' : 'UNSOLVED',
        solvedOn: solvedCount < 5 ? new Date() : null
      }
    })
    if (solvedCount < 5) {
      solvedCount++
    }
  }
  
  console.log(`Seeded ${uniqueQuestions.length} questions (${solvedCount} initially solved)`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
