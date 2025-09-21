"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Clock, MapPin, User, Home, Calendar } from "lucide-react"
import { markAttendance, validateAttendanceMarking, type AttendanceRecord } from "@/lib/attendance"
import Link from "next/link"

export default function AttendanceSuccessPage() {
  const [isMarking, setIsMarking] = useState(true)
  const [attendanceRecord, setAttendanceRecord] = useState<AttendanceRecord | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const sessionId = searchParams.get("sessionId")
  const confidence = Number.parseFloat(searchParams.get("confidence") || "0")
  const liveness = Number.parseFloat(searchParams.get("liveness") || "0")

  useEffect(() => {
    if (!sessionId || !user?.id) {
      setError("Invalid attendance parameters")
      setIsMarking(false)
      return
    }

    const processAttendance = async () => {
      try {
        // Validate attendance marking
        const validation = validateAttendanceMarking(sessionId, user.id, confidence, liveness)

        if (!validation.valid) {
          setError(validation.reason || "Attendance marking failed")
          setIsMarking(false)
          return
        }

        // Mark attendance
        const record = await markAttendance({
          sessionId,
          studentId: user.id,
          timestamp: new Date(),
          method: "hybrid", // QR + Face verification
          confidence,
          livenessScore: liveness,
          status: "present",
        })

        setAttendanceRecord(record)
        setIsMarking(false)
      } catch (err) {
        setError("Failed to mark attendance. Please try again.")
        setIsMarking(false)
      }
    }

    processAttendance()
  }, [sessionId, user?.id, confidence, liveness])

  if (isMarking) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">Marking Attendance</h1>
          <p className="text-muted-foreground">Please wait while we process your attendance...</p>
        </div>

        <Card>
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
              <p className="font-medium">Processing attendance...</p>
              <p className="text-sm text-muted-foreground">Verifying your identity and marking your presence</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">Attendance Error</h1>
          <p className="text-muted-foreground">There was an issue marking your attendance</p>
        </div>

        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>

        <div className="flex gap-4">
          <Button asChild>
            <Link href="/student/scan">Try Again</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/student/dashboard">
              <Home className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Attendance Marked Successfully!</h1>
        <p className="text-muted-foreground">Your attendance has been recorded for this session</p>
      </div>

      {attendanceRecord && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-6 w-6" />
              Attendance Confirmed
            </CardTitle>
            <CardDescription className="text-green-700">Your presence has been successfully recorded</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Student</p>
                    <p className="text-sm text-green-700">{user?.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Time</p>
                    <p className="text-sm text-green-700">{attendanceRecord.timestamp.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-sm font-medium">Location</p>
                    <p className="text-sm text-green-700">{attendanceRecord.location || "Classroom"}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium mb-1">Verification Method</p>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    {attendanceRecord.method.toUpperCase()} Verification
                  </Badge>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Confidence Score</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-green-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${attendanceRecord.confidence * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-green-700">{(attendanceRecord.confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-1">Liveness Score</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-green-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${attendanceRecord.livenessScore * 100}%` }}
                      />
                    </div>
                    <span className="text-sm text-green-700">{(attendanceRecord.livenessScore * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-green-200">
              <p className="text-sm text-green-700">
                <strong>Record ID:</strong> {attendanceRecord.id}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">What's Next?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <p className="text-sm">Your attendance is now recorded</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <p className="text-sm">You can view your attendance history</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <p className="text-sm">Check your dashboard for updates</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild className="w-full justify-start">
              <Link href="/student/dashboard">
                <Home className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
            <Button variant="outline" asChild className="w-full justify-start bg-transparent">
              <Link href="/student/attendance">
                <Calendar className="mr-2 h-4 w-4" />
                View Attendance History
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Process Complete</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>QR Code Scanned</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Face Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Attendance Marked</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
