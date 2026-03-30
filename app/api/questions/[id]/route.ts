import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  url: z.string().url().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional().nullable(),
  ownerPersonId: z.string().optional().nullable()
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = updateSchema.parse(body)
    
    const updateData: any = {}
    if (data.title !== undefined) updateData.title = data.title
    if (data.url !== undefined) updateData.url = data.url
    if (data.difficulty !== undefined) updateData.difficulty = data.difficulty
    if (data.ownerPersonId !== undefined) updateData.ownerPersonId = data.ownerPersonId
    
    const question = await prisma.question.update({
      where: { id: params.id },
      data: updateData,
      include: {
        owner: true
      }
    })
    
    return NextResponse.json({ question })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating question:', error)
    return NextResponse.json(
      { error: 'Failed to update question' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.question.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting question:', error)
    return NextResponse.json(
      { error: 'Failed to delete question' },
      { status: 500 }
    )
  }
}
