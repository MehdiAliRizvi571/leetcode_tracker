import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  leftAt: z.string().optional().nullable()
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = updateSchema.parse(body)
    
    const updateData: any = {}
    if (data.name !== undefined) updateData.name = data.name
    if (data.isActive !== undefined) updateData.isActive = data.isActive
    if (data.leftAt !== undefined) updateData.leftAt = data.leftAt ? new Date(data.leftAt) : null
    
    if (data.isActive !== undefined) {
      if (!data.isActive) {
        updateData.leftAt = new Date()
      } else {
        updateData.leftAt = null
      }
    }
    
    const person = await prisma.person.update({
      where: { id: params.id },
      data: updateData
    })
    
    return NextResponse.json({ person })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating person:', error)
    return NextResponse.json(
      { error: 'Failed to update person' },
      { status: 500 }
    )
  }
}
