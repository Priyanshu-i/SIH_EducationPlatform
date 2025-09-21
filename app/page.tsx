"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Users, QrCode, Camera } from "lucide-react"

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "student") {
        router.push("/student/dashboard")
      } else if (user.role === "teacher") {
        router.push("/teacher/dashboard")
      }
    }
  }, [isAuthenticated, user, router])

  if (isAuthenticated) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-primary rounded-full">
              <GraduationCap className="h-12 w-12 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-balance mb-4">Smart Attendance System</h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            Modern attendance management with QR codes and face verification for educational institutions
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
          <Card className="text-center">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>For Students</CardTitle>
              <CardDescription>
                Quick and easy attendance marking with QR scanning and face verification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push("/auth/login?role=student")} className="w-full">
                Student Login
              </Button>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <GraduationCap className="h-8 w-8 text-primary" />
              </div>
              <CardTitle>For Teachers</CardTitle>
              <CardDescription>Manage classes, generate QR codes, and track attendance efficiently</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => router.push("/auth/login?role=teacher")} className="w-full">
                Teacher Login
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <QrCode className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="font-semibold mb-2">QR Code Scanning</h3>
            <p className="text-sm text-muted-foreground">Instant attendance marking with secure QR codes</p>
          </div>

          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Camera className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="font-semibold mb-2">Face Verification</h3>
            <p className="text-sm text-muted-foreground">Advanced biometric verification for security</p>
          </div>

          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Users className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="font-semibold mb-2">Real-time Tracking</h3>
            <p className="text-sm text-muted-foreground">Live attendance monitoring and reporting</p>
          </div>
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            New to the system?{" "}
            <Button variant="link" onClick={() => router.push("/auth/register")} className="p-0 h-auto">
              Register here
            </Button>
          </p>
        </div>
      </div>
    </div>
  )
}
