import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSchema = z.object({
  isSettled: z.boolean().optional(),
  recipientPersonId: z.string().optional().nullable()
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = updateSchema.parse(body)
    
    const updateData: any = {}
    
    if (data.recipientPersonId !== undefined) {
      updateData.recipientPersonId = data.recipientPersonId
    }
    
    if (data.isSettled !== undefined) {
      updateData.isSettled = data.isSettled
      if (data.isSettled) {
        updateData.settledAt = new Date()
      } else {
        updateData.settledAt = null
      }
    }
    
    const penalty = await prisma.penalty.update({
      where: { id: params.id },
      data: updateData,
      include: {
        question: true,
        defaulter: true,
        recipient: true
      }
    })
    
    return NextResponse.json({ penalty })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating penalty:', error)
    return NextResponse.json(
      { error: 'Failed to update penalty' },
      { status: 500 }
    )
  }
}
