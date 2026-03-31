import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const createSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  category: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional(),
  ownerPersonId: z.string().optional().nullable()
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const poolStatus = searchParams.get('poolStatus')
    
    const where: any = {}
    if (poolStatus) {
      where.poolStatus = poolStatus
    }
    
    const questions = await prisma.question.findMany({
      where,
      include: {
        owner: true,
        assignedPerson: true
      },
      orderBy: [
        { sourceOrder: 'asc' },
        { createdAt: 'asc' }
      ]
    })
    
    return NextResponse.json({ questions })
  } catch (error) {
    console.error('Error fetching questions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = createSchema.parse(body)
    
    const question = await prisma.question.create({
      data: {
        title: data.title,
        url: data.url,
        category: data.category,
        difficulty: data.difficulty as any,
        ownerPersonId: data.ownerPersonId,
        poolStatus: 'UNSOLVED'
      },
      include: {
        owner: true,
        assignedPerson: true
      }
    })
    
    return NextResponse.json({ question }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error creating question:', error)
    return NextResponse.json(
      { error: 'Failed to create question' },
      { status: 500 }
    )
  }
}
