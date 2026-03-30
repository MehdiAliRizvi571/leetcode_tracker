import { NextResponse } from 'next/server'
import { getTodaysPlan } from '@/lib/day-logic'

export async function GET() {
  try {
    const dayPlan = await getTodaysPlan()
    
    return NextResponse.json({ dayPlan })
  } catch (error) {
    console.error('Error fetching today\'s plan:', error)
    return NextResponse.json(
      { error: 'Failed to fetch today\'s plan' },
      { status: 500 }
    )
  }
}
