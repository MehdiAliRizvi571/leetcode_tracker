import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const schema = z.object({
  id: z.string(),
  isDone: z.boolean()
})

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, isDone } = schema.parse(body)
    
    const completion = await prisma.reviewCompletion.update({
      where: { id },
      data: {
        isDone,
        completedAt: isDone ? new Date() : null
      },
      include: {
        person: true,
        question: true
      }
    })
    
    return NextResponse.json({ completion })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating review completion:', error)
    return NextResponse.json(
      { error: 'Failed to update review completion' },
      { status: 500 }
    )
  }
}
