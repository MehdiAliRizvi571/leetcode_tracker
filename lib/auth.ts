import { cookies } from 'next/headers'

const SESSION_COOKIE_NAME = 'leetcode-tracker-session'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000

export async function verifyPasscode(passcode: string): Promise<boolean> {
  const correctPasscode = process.env.SHARED_PASSCODE
  if (!correctPasscode) {
    throw new Error('SHARED_PASSCODE not configured')
  }
  return passcode === correctPasscode
}

export async function createSession() {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  })
}

export async function getSession(): Promise<boolean> {
  const cookieStore = await cookies()
  const session = cookieStore.get(SESSION_COOKIE_NAME)
  return !!session
}

export async function destroySession() {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}
