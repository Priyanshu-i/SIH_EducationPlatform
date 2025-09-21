export interface QRData {
  sessionId: string
  nonce: string
  timestamp: number
  expiresAt: number
}

export interface Session {
  id: string
  classId: string
  teacherId: string
  subject: string
  startTime: Date
  endTime?: Date
  mode: "offline" | "online" | "hybrid"
  qrNonce?: string
  status: "scheduled" | "ongoing" | "completed"
}

// Mock sessions data
export const mockSessions: Session[] = [
  {
    id: "session-1",
    classId: "class-10a",
    teacherId: "T001",
    subject: "Mathematics",
    startTime: new Date(),
    mode: "offline",
    status: "ongoing",
  },
  {
    id: "session-2",
    classId: "class-10b",
    teacherId: "T001",
    subject: "Physics",
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
    mode: "offline",
    status: "scheduled",
  },
]

export const generateQRData = (sessionId: string): QRData => {
  const nonce = Math.random().toString(36).substring(2, 15)
  const timestamp = Date.now()
  const expiresAt = timestamp + 15 * 60 * 1000 // 15 minutes validity

  return {
    sessionId,
    nonce,
    timestamp,
    expiresAt,
  }
}

export const validateQRData = (qrData: QRData): { valid: boolean; reason?: string } => {
  const now = Date.now()

  if (now > qrData.expiresAt) {
    return { valid: false, reason: "QR code has expired" }
  }

  // Check if session exists
  const session = mockSessions.find((s) => s.id === qrData.sessionId)
  if (!session) {
    return { valid: false, reason: "Invalid session" }
  }

  if (session.status !== "ongoing") {
    return { valid: false, reason: "Session is not active" }
  }

  return { valid: true }
}

export const encodeQRData = (qrData: QRData): string => {
  return btoa(JSON.stringify(qrData))
}

export const decodeQRData = (encodedData: string): QRData | null => {
  try {
    return JSON.parse(atob(encodedData))
  } catch {
    return null
  }
}
