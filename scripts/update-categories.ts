import { PrismaClient } from '@prisma/client'
import { neetcode150 } from '../lib/seed-data-full'

const prisma = new PrismaClient()

async function updateCategories() {
  console.log('Updating categories for all questions...')
  
  let updated = 0
  for (const question of neetcode150) {
    try {
      await prisma.question.updateMany({
        where: { url: question.url },
        data: { category: question.category }
      })
      updated++
    } catch (error) {
      console.error(`Failed to update ${question.title}:`, error)
    }
  }
  
  console.log(`✅ Updated ${updated} questions with categories`)
}

updateCategories()
  .then(() => {
    console.log('Done!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Error:', error)
    process.exit(1)
  })
