import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { selectRandomPenaltyRecipient } from '@/lib/day-logic'
import { z } from 'zod'

const schema = z.object({
  status: z.enum(['PENDING', 'DONE', 'MISSED']).optional(),
  notes: z.string().optional(),
  assigneePersonId: z.string().optional().nullable()
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = schema.parse(body)
    
    const task = await prisma.dayTask.findUnique({
      where: { id: params.id },
      include: { question: true, assignee: true }
    })
    
    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    const updateData: any = {}
    
    if (data.notes !== undefined) {
      updateData.notes = data.notes
    }
    
    if (data.assigneePersonId !== undefined) {
      updateData.assigneePersonId = data.assigneePersonId
    }
    
    if (data.status) {
      updateData.status = data.status
      
      if (data.status === 'DONE') {
        updateData.completedAt = new Date()
        
        if (task.taskType === 'EXPLAIN') {
          await prisma.question.update({
            where: { id: task.questionId },
            data: {
              poolStatus: 'EXPLAINED_PENDING',
              explainedOn: new Date()
            }
          })
        }
      } else if (data.status === 'MISSED' && task.taskType === 'EXPLAIN') {
        if (!task.assigneePersonId) {
          return NextResponse.json(
            { error: 'Cannot mark task as MISSED without an assignee' },
            { status: 400 }
          )
        }
        
        const recipientId = await selectRandomPenaltyRecipient(task.assigneePersonId)
        
        await prisma.penalty.create({
          data: {
            dayPlanId: task.dayPlanId,
            questionId: task.questionId,
            defaulterPersonId: task.assigneePersonId,
            recipientPersonId: recipientId,
            reason: 'Missed explanation'
          }
        })
      }
    }

    const updatedTask = await prisma.dayTask.update({
      where: { id: params.id },
      data: updateData,
      include: {
        question: true,
        assignee: true
      }
    })
    
    return NextResponse.json({ task: updatedTask })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Error updating task:', error)
    return NextResponse.json(
      { error: 'Failed to update task' },
      { status: 500 }
    )
  }
}
