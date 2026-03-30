import { NextRequest, NextResponse } from 'next/server'
import { startNewDay } from '@/lib/day-logic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const source = body.source === 'CRON' ? 'CRON' : 'MANUAL_RECOVERY'
    
    const result = await startNewDay(new Date(), source)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error starting new day:', error)
    return NextResponse.json(
      { error: 'Failed to start new day', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
