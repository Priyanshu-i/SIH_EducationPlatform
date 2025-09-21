"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { QRGenerator } from "@/components/qr/qr-generator"
import { mockSessions, type Session } from "@/lib/qr-utils"
import { BookOpen, Users, Play, Square } from "lucide-react"

export default function TeacherQRPage() {
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
  const [sessions, setSessions] = useState(mockSessions)

  const handleSessionStart = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((session) => (session.id === sessionId ? { ...session, status: "ongoing" as const } : session)),
    )
  }

  const handleSessionEnd = (sessionId: string) => {
  setSessions((prev) =>
    prev.map((session) =>
      session.id === sessionId
        ? { ...session, status: "completed" as const, endTime: new Date() }
        : session,
    ),
  )
  setSelectedSession(null) // Unmount QRGenerator and show placeholder
}

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ongoing":
        return "bg-green-500"
      case "completed":
        return "bg-gray-500"
      case "scheduled":
        return "bg-blue-500"
      default:
        return "bg-gray-500"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">QR Code Management</h1>
        <p className="text-muted-foreground">Generate and manage QR codes for attendance tracking</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Session Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Select Session
            </CardTitle>
            <CardDescription>Choose a class session to generate QR code</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Active Sessions</label>
              <Select
                value={selectedSession?.id || ""}
                onValueChange={(value) => {
                  const session = sessions.find((s) => s.id === value)
                  setSelectedSession(session || null)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a session" />
                </SelectTrigger>
                <SelectContent>
                  {sessions.map((session) => (
                    <SelectItem key={session.id} value={session.id}>
                      {session.subject} - Class {session.classId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedSession && (
              <div className="space-y-4 p-4 border rounded-lg">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{selectedSession.subject}</h3>
                  <Badge variant={selectedSession.status === "ongoing" ? "default" : "secondary"}>
                    {selectedSession.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Class</p>
                    <p className="font-medium">{selectedSession.classId}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Mode</p>
                    <p className="font-medium capitalize">{selectedSession.mode}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Start Time</p>
                    <p className="font-medium">{selectedSession.startTime.toLocaleTimeString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(selectedSession.status)}`} />
                      <span className="capitalize">{selectedSession.status}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {selectedSession.status === "scheduled" && (
                    <Button onClick={() => handleSessionStart(selectedSession.id)} size="sm" className="flex-1">
                      <Play className="mr-2 h-4 w-4" />
                      Start Session
                    </Button>
                  )}
                  {selectedSession.status === "ongoing" && (
                    <Button
                      onClick={() => handleSessionEnd(selectedSession.id)}
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Square className="mr-2 h-4 w-4" />
                      End Session
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* QR Generator */}
        {selectedSession && (
          <QRGenerator
            session={selectedSession}
            onQRGenerated={(qrData) => {
              console.log("QR Generated:", qrData)
            }}
          />
        )}
      </div>

      {/* All Sessions Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Sessions
          </CardTitle>
          <CardDescription>Overview of all your class sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(session.status)}`} />
                  <div>
                    <p className="font-medium">{session.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      Class {session.classId} • {session.startTime.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={session.status === "ongoing" ? "default" : "secondary"}>{session.status}</Badge>
                  <Button variant="outline" size="sm" onClick={() => setSelectedSession(session)}>
                    Select
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
