import { NextRequest, NextResponse } from 'next/server'
import { verifyPasscode, createSession } from '@/lib/auth'
import { z } from 'zod'

const schema = z.object({
  passcode: z.string().min(1)
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { passcode } = schema.parse(body)
    
    const isValid = await verifyPasscode(passcode)
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid passcode' },
        { status: 401 }
      )
    }
    
    await createSession()
    
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
