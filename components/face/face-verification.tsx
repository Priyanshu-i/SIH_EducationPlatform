"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, CheckCircle, XCircle, RefreshCw, User, Shield } from "lucide-react"
import {
  performFaceVerification,
  captureFaceImage,
  validateFaceImage,
  type FaceVerificationResult,
} from "@/lib/face-verification"

interface FaceVerificationProps {
  sessionId: string
  studentId: string
  onVerificationComplete?: (result: FaceVerificationResult) => void
  onVerificationError?: (error: string) => void
}

export function FaceVerification({
  sessionId,
  studentId,
  onVerificationComplete,
  onVerificationError,
}: FaceVerificationProps) {
  const [isCapturing, setIsCapturing] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<FaceVerificationResult | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(0)
  const [hasCamera, setHasCamera] = useState(true)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    return () => {
      // Cleanup camera stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)
    } else if (countdown === 0 && isCapturing) {
      captureAndVerify()
    }

    return () => clearInterval(interval)
  }, [countdown, isCapturing])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
      }

      setIsCapturing(true)
      setVerificationResult(null)
      setCapturedImage(null)
      setCountdown(3) // 3 second countdown
    } catch (error) {
      console.error("Camera access error:", error)
      setHasCamera(false)
      onVerificationError?.("Camera access denied or not available")
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsCapturing(false)
    setCountdown(0)
  }

  const captureAndVerify = async () => {
    if (!videoRef.current) return

    try {
      setIsVerifying(true)

      // Capture image from video
      const imageData = await captureFaceImage(videoRef.current)
      setCapturedImage(imageData)

      // Validate image
      const validation = validateFaceImage(imageData)
      if (!validation.valid) {
        throw new Error(validation.reason)
      }

      // Perform face verification
      const result = await performFaceVerification(imageData, studentId)
      setVerificationResult(result)

      if (result.success) {
        onVerificationComplete?.(result)
      } else {
        onVerificationError?.(result.message)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Face verification failed"
      onVerificationError?.(errorMessage)
    } finally {
      setIsVerifying(false)
      stopCamera()
    }
  }

  const simulateVerification = async () => {
    setIsVerifying(true)

    // Simulate face verification for demo
    const mockResult = await performFaceVerification("mock-image-data", studentId)
    setVerificationResult(mockResult)

    if (mockResult.success) {
      onVerificationComplete?.(mockResult)
    } else {
      onVerificationError?.(mockResult.message)
    }

    setIsVerifying(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Face Verification
        </CardTitle>
        <CardDescription>Verify your identity to complete attendance marking</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isCapturing && !verificationResult && (
          <div className="text-center space-y-4">
            <div className="p-8 border-2 border-dashed rounded-lg">
              <User className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Ready for face verification</p>
              <p className="text-sm text-muted-foreground mb-4">
                Position your face in the camera frame and look directly at the camera
              </p>
              <Button onClick={startCamera} disabled={!hasCamera}>
                <Camera className="mr-2 h-4 w-4" />
                Start Face Verification
              </Button>
            </div>

            {!hasCamera && (
              <Alert>
                <AlertDescription>Camera not available. You can still complete verification manually.</AlertDescription>
              </Alert>
            )}

            <div className="pt-4 border-t">
              <Button
                variant="outline"
                onClick={simulateVerification}
                className="w-full bg-transparent"
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Demo: Simulate Face Verification"
                )}
              </Button>
            </div>
          </div>
        )}

        {isCapturing && (
          <div className="space-y-4">
            <div className="relative">
              <video ref={videoRef} autoPlay playsInline className="w-full h-64 bg-black rounded-lg object-cover" />

              {/* Face detection overlay */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 border-2 border-white rounded-full opacity-50"></div>
              </div>

              {/* Countdown overlay */}
              {countdown > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                  <div className="text-white text-6xl font-bold">{countdown}</div>
                </div>
              )}
            </div>

            <div className="text-center space-y-2">
              <p className="text-sm font-medium">
                {countdown > 0 ? `Get ready... ${countdown}` : "Hold still while we capture your image"}
              </p>
              <p className="text-xs text-muted-foreground">Look directly at the camera and ensure good lighting</p>
            </div>

            <Button onClick={stopCamera} variant="outline" className="w-full bg-transparent">
              Cancel
            </Button>
          </div>
        )}

        {isVerifying && (
          <div className="text-center space-y-4">
            <div className="p-8 border rounded-lg">
              <RefreshCw className="h-16 w-16 mx-auto text-primary mb-4 animate-spin" />
              <p className="font-medium mb-2">Verifying your identity...</p>
              <p className="text-sm text-muted-foreground">Please wait while we process your biometric data</p>
            </div>
          </div>
        )}

        {verificationResult && (
          <div className="space-y-4">
            <div
              className={`p-6 rounded-lg border-2 ${
                verificationResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
              }`}
            >
              <div className="text-center">
                {verificationResult.success ? (
                  <CheckCircle className="h-16 w-16 mx-auto text-green-600 mb-4" />
                ) : (
                  <XCircle className="h-16 w-16 mx-auto text-red-600 mb-4" />
                )}
                <p
                  className={`font-medium text-lg mb-2 ${
                    verificationResult.success ? "text-green-800" : "text-red-800"
                  }`}
                >
                  {verificationResult.message}
                </p>

                {verificationResult.success && (
                  <div className="space-y-3 mt-4">
                    <div>
                      <p className="text-sm text-green-700 mb-1">Confidence Score</p>
                      <Progress value={verificationResult.confidence * 100} className="h-2" />
                      <p className="text-xs text-green-600 mt-1">{(verificationResult.confidence * 100).toFixed(1)}%</p>
                    </div>

                    <div>
                      <p className="text-sm text-green-700 mb-1">Liveness Score</p>
                      <Progress value={verificationResult.livenessScore * 100} className="h-2" />
                      <p className="text-xs text-green-600 mt-1">
                        {(verificationResult.livenessScore * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {!verificationResult.success && (
              <Button
                onClick={() => {
                  setVerificationResult(null)
                  setCapturedImage(null)
                }}
                className="w-full"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            )}
          </div>
        )}

        {capturedImage && (
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-2">Captured Image</p>
            <img
              src={capturedImage || "/placeholder.svg"}
              alt="Captured face"
              className="w-24 h-24 rounded-full mx-auto object-cover border-2"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
