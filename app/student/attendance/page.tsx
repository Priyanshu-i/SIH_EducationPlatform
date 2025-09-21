"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, TrendingUp, Clock, CheckCircle, XCircle, Filter } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getAttendanceByStudent, calculateAttendanceStats, type AttendanceRecord } from "@/lib/attendance"

// Mock data for demonstration
const mockAttendanceHistory: AttendanceRecord[] = [
  {
    id: "att-1",
    sessionId: "session-1",
    studentId: "student-1",
    timestamp: new Date("2024-01-15T09:00:00"),
    method: "hybrid",
    confidence: 0.92,
    livenessScore: 0.88,
    status: "present",
    location: "Room 101",
  },
  {
    id: "att-2",
    sessionId: "session-2",
    studentId: "student-1",
    timestamp: new Date("2024-01-14T11:00:00"),
    method: "hybrid",
    confidence: 0.89,
    livenessScore: 0.85,
    status: "present",
    location: "Room 102",
  },
  {
    id: "att-3",
    sessionId: "session-3",
    studentId: "student-1",
    timestamp: new Date("2024-01-13T14:00:00"),
    method: "qr",
    confidence: 0.0,
    livenessScore: 0.0,
    status: "absent",
    location: "Room 101",
  },
]

export default function StudentAttendancePage() {
  const { user } = useAuth()
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([])
  const [filter, setFilter] = useState<"all" | "present" | "absent">("all")
  const [stats, setStats] = useState({
    totalClasses: 0,
    presentClasses: 0,
    absentClasses: 0,
    percentage: 0,
  })

  useEffect(() => {
    // In real app, this would fetch from API
    const records = user?.id ? getAttendanceByStudent(user.id) : mockAttendanceHistory
    setAttendanceRecords(records)

    const calculatedStats = user?.id
      ? calculateAttendanceStats(user.id)
      : {
          totalClasses: mockAttendanceHistory.length,
          presentClasses: mockAttendanceHistory.filter((r) => r.status === "present").length,
          absentClasses: mockAttendanceHistory.filter((r) => r.status === "absent").length,
          percentage: 66.7,
        }
    setStats(calculatedStats)
  }, [user?.id])

  useEffect(() => {
    const filtered =
      filter === "all" ? attendanceRecords : attendanceRecords.filter((record) => record.status === filter)
    setFilteredRecords(filtered)
  }, [attendanceRecords, filter])

  const getStatusIcon = (status: string) => {
    return status === "present" ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    )
  }

  const getStatusColor = (status: string) => {
    return status === "present" ? "bg-green-500" : "bg-red-500"
  }

  const getMethodBadge = (method: string) => {
    const colors = {
      qr: "bg-blue-100 text-blue-800",
      face: "bg-purple-100 text-purple-800",
      hybrid: "bg-green-100 text-green-800",
    }

    return (
      <Badge className={colors[method as keyof typeof colors] || "bg-gray-100 text-gray-800"}>
        {method.toUpperCase()}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Attendance History</h1>
        <p className="text-muted-foreground">View your attendance records and statistics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.percentage}%</div>
            <Progress value={stats.percentage} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {stats.presentClasses} of {stats.totalClasses} classes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClasses}</div>
            <p className="text-xs text-muted-foreground">Classes attended this semester</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.presentClasses}</div>
            <p className="text-xs text-muted-foreground">Classes attended</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.absentClasses}</div>
            <p className="text-xs text-muted-foreground">Classes missed</p>
          </CardContent>
        </Card>
      </div>

      {/* Attendance Records */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Attendance Records
              </CardTitle>
              <CardDescription>Detailed history of your attendance</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <Select value={filter} onValueChange={(value: "all" | "present" | "absent") => setFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRecords.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No attendance records found</p>
              </div>
            ) : (
              filteredRecords.map((record) => (
                <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(record.status)}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(record.status)}
                        <p className="font-medium">Session {record.sessionId}</p>
                        {getMethodBadge(record.method)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {record.timestamp.toLocaleDateString()} at {record.timestamp.toLocaleTimeString()}
                      </p>
                      {record.location && <p className="text-xs text-muted-foreground">Location: {record.location}</p>}
                    </div>
                  </div>

                  <div className="text-right">
                    <Badge variant={record.status === "present" ? "default" : "destructive"}>{record.status}</Badge>
                    {record.method === "hybrid" && record.confidence > 0 && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Confidence: {(record.confidence * 100).toFixed(1)}%
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
