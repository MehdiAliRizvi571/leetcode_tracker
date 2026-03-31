import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { startOfDay } from 'date-fns'

export async function POST(request: NextRequest) {
  try {
    const today = startOfDay(new Date())
    
    // Delete today's plan and all related data
    await prisma.dayPlan.deleteMany({
      where: { planDate: today }
    })
    
    return NextResponse.json({ success: true, message: 'Today\'s plan deleted' })
  } catch (error) {
    console.error('Error resetting day:', error)
    return NextResponse.json(
      { error: 'Failed to reset day' },
      { status: 500 }
    )
  }
}
