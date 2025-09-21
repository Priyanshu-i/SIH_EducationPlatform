export interface AttendanceRecord {
  id: string
  sessionId: string
  studentId: string
  timestamp: Date
  method: "qr" | "face" | "hybrid"
  confidence: number
  livenessScore: number
  status: "present" | "absent" | "suspicious"
  location?: string
}

export interface AttendanceEvent {
  sessionId: string
  studentId: string
  timestamp: Date
  method: "qr" | "face" | "hybrid"
  confidence: number
  livenessScore: number
  status: "present" | "absent" | "suspicious"
}

// Mock attendance storage
const attendanceRecords: AttendanceRecord[] = []

export const markAttendance = async (event: AttendanceEvent): Promise<AttendanceRecord> => {
  const record: AttendanceRecord = {
    id: `attendance-${Date.now()}`,
    ...event,
    location: "Classroom A", // Mock location
  }

  // Simulate API call delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  attendanceRecords.push(record)

  return record
}

export const getAttendanceByStudent = (studentId: string): AttendanceRecord[] => {
  return attendanceRecords.filter((record) => record.studentId === studentId)
}

export const getAttendanceBySession = (sessionId: string): AttendanceRecord[] => {
  return attendanceRecords.filter((record) => record.sessionId === sessionId)
}

export const calculateAttendanceStats = (studentId: string) => {
  const records = getAttendanceByStudent(studentId)
  const totalClasses = records.length
  const presentClasses = records.filter((r) => r.status === "present").length
  const percentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0

  return {
    totalClasses,
    presentClasses,
    absentClasses: totalClasses - presentClasses,
    percentage: Math.round(percentage * 10) / 10,
  }
}

export const validateAttendanceMarking = (
  sessionId: string,
  studentId: string,
  confidence: number,
  livenessScore: number,
): { valid: boolean; reason?: string } => {
  // Check if already marked for this session
  const existingRecord = attendanceRecords.find((r) => r.sessionId === sessionId && r.studentId === studentId)

  if (existingRecord) {
    return { valid: false, reason: "Attendance already marked for this session" }
  }

  // Check confidence thresholds
  if (confidence < 0.7) {
    return { valid: false, reason: "Face verification confidence too low" }
  }

  if (livenessScore < 0.6) {
    return { valid: false, reason: "Liveness detection failed" }
  }

  return { valid: true }
}
