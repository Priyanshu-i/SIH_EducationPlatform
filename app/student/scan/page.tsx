"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { QRScanner } from "@/components/qr/qr-scanner"
import type { QRData } from "@/lib/qr-utils"
import { CheckCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function StudentScanPage() {
  const [scanSuccess, setScanSuccess] = useState(false)
  const [scannedData, setScannedData] = useState<QRData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleScanSuccess = (qrData: QRData) => {
    setScannedData(qrData)
    setScanSuccess(true)
    setError(null)

    // Auto-redirect to face verification after 2 seconds
    setTimeout(() => {
      router.push(`/student/face-verification?sessionId=${qrData.sessionId}&nonce=${qrData.nonce}`)
    }, 2000)
  }

  const handleScanError = (errorMessage: string) => {
    setError(errorMessage)
    setScanSuccess(false)
    setScannedData(null)
  }

  const proceedToFaceVerification = () => {
    if (scannedData) {
      router.push(`/student/face-verification?sessionId=${scannedData.sessionId}&nonce=${scannedData.nonce}`)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Scan QR Code</h1>
        <p className="text-muted-foreground">Scan the QR code displayed by your teacher to mark attendance</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {scanSuccess && scannedData && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle className="h-5 w-5" />
              QR Code Verified Successfully!
            </CardTitle>
            <CardDescription className="text-green-700">Proceeding to face verification...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Session ID:</strong> {scannedData.sessionId}
              </p>
              <p>
                <strong>Timestamp:</strong> {new Date(scannedData.timestamp).toLocaleString()}
              </p>
              <p>
                <strong>Expires:</strong> {new Date(scannedData.expiresAt).toLocaleString()}
              </p>
            </div>
            <Button onClick={proceedToFaceVerification} className="w-full mt-4">
              Continue to Face Verification
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      )}

      {!scanSuccess && (
        <div className="max-w-md mx-auto">
          <QRScanner onScanSuccess={handleScanSuccess} onScanError={handleScanError} />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>1. Ask your teacher to display the QR code for the current class</p>
          <p>2. Click "Start Camera" and position the QR code within the frame</p>
          <p>3. Wait for automatic detection and verification</p>
          <p>4. Proceed to face verification once the QR code is validated</p>
          <p>5. Complete the attendance marking process</p>
        </CardContent>
      </Card>
    </div>
  )
}
