import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { neetcode150 } from '@/lib/seed-data'

export async function POST() {
  try {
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

    const uniqueQuestions = Array.from(
      new Map(neetcode150.map(q => [q.url, q])).values()
    )

    let solvedCount = 0
    for (const question of uniqueQuestions) {
      const poolStatus = solvedCount < 5 ? 'SOLVED' : 'UNSOLVED'
      
      await prisma.question.upsert({
        where: { url: question.url },
        update: {},
        create: {
          title: question.title,
          url: question.url,
          sourceOrder: question.order,
          difficulty: question.difficulty as any,
          poolStatus: poolStatus as any,
          solvedOn: solvedCount < 5 ? new Date() : null,
        },
      })
      
      if (poolStatus === 'SOLVED') {
        solvedCount++
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Seeded ${defaultPeople.length} people and ${uniqueQuestions.length} questions (${solvedCount} initially solved)`
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json(
      { error: 'Failed to seed database', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
