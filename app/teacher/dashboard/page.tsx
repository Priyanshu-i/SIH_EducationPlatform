"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Calendar, Clock, Users, QrCode, TrendingUp, Bell, BookOpen, CheckCircle } from "lucide-react"
import Link from "next/link"

// Mock data - in real app, this would come from your backend
const mockTeacherData = {
  totalStudents: 120,
  activeClasses: 4,
  todayAttendance: 85.5,
  todayClasses: [
    { id: 1, subject: "Mathematics", time: "09:00 AM", class: "10-A", students: 30, attended: 28 },
    { id: 2, subject: "Physics", time: "11:00 AM", class: "10-B", students: 32, attended: 0, status: "upcoming" },
    { id: 3, subject: "Mathematics", time: "02:00 PM", class: "10-C", students: 28, attended: 0, status: "upcoming" },
  ],
  recentSessions: [
    { id: 1, subject: "Mathematics", class: "10-A", date: "2024-01-15", attendance: 93.3 },
    { id: 2, subject: "Physics", class: "10-B", date: "2024-01-14", attendance: 87.5 },
    { id: 3, subject: "Mathematics", class: "10-C", date: "2024-01-14", attendance: 89.3 },
    { id: 4, subject: "Physics", class: "10-A", date: "2024-01-13", attendance: 91.7 },
  ],
  notifications: [
    { id: 1, message: "Low attendance alert for Physics 10-B", type: "warning", time: "2 hours ago" },
    { id: 2, message: "QR code generated for Mathematics 10-A", type: "info", time: "3 hours ago" },
    { id: 3, message: "Attendance report ready for download", type: "success", time: "1 day ago" },
  ],
}

export default function TeacherDashboard() {
  const { user } = useAuth()
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600"
    if (percentage >= 75) return "text-yellow-600"
    return "text-red-600"
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "warning":
        return <Clock className="h-4 w-4 text-yellow-500" />
      default:
        return <Bell className="h-4 w-4 text-blue-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-balance">Welcome back, {user?.name?.split(" ")[0]}!</h1>
          <p className="text-muted-foreground">
            {currentTime.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/teacher/qr">
              <QrCode className="mr-2 h-4 w-4" />
              Generate QR Code
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTeacherData.totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across {mockTeacherData.activeClasses} classes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTeacherData.todayAttendance}%</div>
            <Progress value={mockTeacherData.todayAttendance} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">Above average performance</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Classes Today</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTeacherData.todayClasses.length}</div>
            <p className="text-xs text-muted-foreground">
              {mockTeacherData.todayClasses.filter((c) => c.attended > 0).length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockTeacherData.notifications.length}</div>
            <p className="text-xs text-muted-foreground">Unread messages</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Today's Classes
            </CardTitle>
            <CardDescription>Your teaching schedule for today</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTeacherData.todayClasses.map((classItem) => (
                <div key={classItem.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-3 h-3 rounded-full ${classItem.attended > 0 ? "bg-green-500" : "bg-blue-500"}`}
                    />
                    <div>
                      <p className="font-medium">{classItem.subject}</p>
                      <p className="text-sm text-muted-foreground">Class {classItem.class}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{classItem.time}</p>
                    {classItem.attended > 0 ? (
                      <p className="text-xs text-muted-foreground">
                        {classItem.attended}/{classItem.students} present
                      </p>
                    ) : (
                      <Badge variant="secondary">Upcoming</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
              <Link href="/teacher/schedule">View Full Schedule</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Sessions
            </CardTitle>
            <CardDescription>Latest attendance records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTeacherData.recentSessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{session.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      Class {session.class} • {session.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-medium ${getAttendanceColor(session.attendance)}`}>{session.attendance}%</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
              <Link href="/teacher/reports">View All Reports</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Recent Notifications
          </CardTitle>
          <CardDescription>Latest updates and alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTeacherData.notifications.map((notification) => (
              <div key={notification.id} className="flex items-start gap-3 p-3 border rounded-lg">
                {getNotificationIcon(notification.type)}
                <div className="flex-1">
                  <p className="text-sm">{notification.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                </div>
              </div>
            ))}
          </div>
          <Button variant="outline" className="w-full mt-4 bg-transparent" asChild>
            <Link href="/teacher/notifications">View All Notifications</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
