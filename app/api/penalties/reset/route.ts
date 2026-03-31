import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    // Delete all penalties
    const result = await prisma.penalty.deleteMany({})
    
    return NextResponse.json({ 
      success: true, 
      message: `Deleted ${result.count} penalties`,
      count: result.count
    })
  } catch (error) {
    console.error('Error resetting penalties:', error)
    return NextResponse.json(
      { error: 'Failed to reset penalties' },
      { status: 500 }
    )
  }
}
