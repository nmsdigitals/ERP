import { Hono } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { users, type User } from '../data/store'

const auth = new Hono()

// Session store (in-memory; production should use KV)
export const sessions: Record<string, { userId: string; expires: number }> = {}

function generateSessionId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export function getSessionUser(sessionId: string): User | null {
  const session = sessions[sessionId]
  if (!session || session.expires < Date.now()) {
    if (session) delete sessions[sessionId]
    return null
  }
  return users.find(u => u.id === session.userId) || null
}

auth.post('/login', async (c) => {
  const { email, password } = await c.req.json()
  const user = users.find(u => u.email === email && u.password === password && u.active)
  if (!user) {
    return c.json({ error: 'Invalid credentials' }, 401)
  }
  const sessionId = generateSessionId()
  sessions[sessionId] = { userId: user.id, expires: Date.now() + 86400000 * 7 } // 7 days
  
  const { password: _, ...safeUser } = user
  return c.json({ success: true, user: safeUser, sessionId })
})

auth.post('/logout', (c) => {
  const sessionId = c.req.header('x-session-id') || ''
  if (sessionId) delete sessions[sessionId]
  return c.json({ success: true })
})

auth.get('/me', (c) => {
  const sessionId = c.req.header('x-session-id') || ''
  const user = getSessionUser(sessionId)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const { password: _, ...safeUser } = user
  return c.json(safeUser)
})

export default auth
