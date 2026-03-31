import { NextRequest, NextResponse } from 'next/server'
import { reassignUnsolvedQuestions } from '@/lib/assignment-logic'

export async function POST(request: NextRequest) {
  try {
    await reassignUnsolvedQuestions()
    return NextResponse.json({ success: true, message: 'Questions reassigned successfully' })
  } catch (error) {
    console.error('Error reassigning questions:', error)
    return NextResponse.json(
      { error: 'Failed to reassign questions' },
      { status: 500 }
    )
  }
}
