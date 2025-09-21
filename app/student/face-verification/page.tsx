"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { FaceVerification } from "@/components/face/face-verification"
import type { FaceVerificationResult } from "@/lib/face-verification"
import { CheckCircle, ArrowLeft, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function FaceVerificationPage() {
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [verificationResult, setVerificationResult] = useState<FaceVerificationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { user } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const sessionId = searchParams.get("sessionId")
  const nonce = searchParams.get("nonce")

  useEffect(() => {
    if (!sessionId || !nonce) {
      setError("Invalid verification parameters. Please scan the QR code again.")
    }
  }, [sessionId, nonce])

  const handleVerificationComplete = (result: FaceVerificationResult) => {
    setVerificationResult(result)
    setVerificationComplete(true)
    setError(null)

    // Auto-redirect to attendance confirmation after 3 seconds
    setTimeout(() => {
      router.push(
        `/student/attendance-success?sessionId=${sessionId}&confidence=${result.confidence}&liveness=${result.livenessScore}`,
      )
    }, 3000)
  }

  const handleVerificationError = (errorMessage: string) => {
    setError(errorMessage)
    setVerificationComplete(false)
  }

  const proceedToAttendance = () => {
    if (verificationResult && sessionId) {
      router.push(
        `/student/attendance-success?sessionId=${sessionId}&confidence=${verificationResult.confidence}&liveness=${verificationResult.livenessScore}`,
      )
    }
  }

  if (!sessionId || !nonce) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">Face Verification</h1>
          <p className="text-muted-foreground">Complete biometric verification to mark attendance</p>
        </div>

        <Alert variant="destructive">
          <AlertDescription>
            Invalid verification parameters. Please scan the QR code again to start the process.
          </AlertDescription>
        </Alert>

        <Button asChild>
          <Link href="/student/scan">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to QR Scanner
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/student/scan">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-balance">Face Verification</h1>
          <p className="text-muted-foreground">Complete biometric verification to mark attendance</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {verificationComplete && verificationResult?.success && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              Verification Successful!
            </CardTitle>
            <CardDescription className="text-green-700">
              Your identity has been verified. Marking attendance...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Student:</strong> {user?.name}
              </p>
              <p>
                <strong>Roll Number:</strong> {user?.rollNumber}
              </p>
              <p>
                <strong>Session ID:</strong> {sessionId}
              </p>
              <p>
                <strong>Verification Time:</strong> {new Date().toLocaleString()}
              </p>
            </div>
            <Button onClick={proceedToAttendance} className="w-full mt-4">
              Complete Attendance Marking
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {!verificationComplete && (
        <div className="max-w-md mx-auto">
          <FaceVerification
            sessionId={sessionId}
            studentId={user?.id || ""}
            onVerificationComplete={handleVerificationComplete}
            onVerificationError={handleVerificationError}
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Verification Process</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span>QR Code Scanned Successfully</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`h-4 w-4 rounded-full ${verificationComplete ? "bg-green-500" : "bg-gray-300"}`} />
            <span>Face Verification {verificationComplete ? "Complete" : "In Progress"}</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`h-4 w-4 rounded-full ${verificationComplete && verificationResult?.success ? "bg-green-500" : "bg-gray-300"}`}
            />
            <span>Attendance Marking</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
