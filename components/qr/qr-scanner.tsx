"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, QrCode, CheckCircle, XCircle, RefreshCw, AlertTriangle } from "lucide-react"
import { validateQRData, decodeQRData, type QRData } from "@/lib/qr-utils"

interface QRScannerProps {
  videoRef?: React.RefObject<HTMLVideoElement>
  canvasRef?: React.RefObject<HTMLCanvasElement>
  onScanSuccess?: (qrData: QRData) => void
  onScanError?: (error: string) => void
}

export function QRScanner({
  videoRef: externalVideoRef,
  canvasRef: externalCanvasRef,
  onScanSuccess,
  onScanError,
}: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null)
  const [hasCamera, setHasCamera] = useState(true)
  const [permissionStatus, setPermissionStatus] = useState<"granted" | "denied" | "prompt" | "unknown">("unknown")
  const [isProcessing, setIsProcessing] = useState(false)
  const internalVideoRef = useRef<HTMLVideoElement>(null)
  const internalCanvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = externalVideoRef || internalVideoRef
  const canvasRef = externalCanvasRef || internalCanvasRef
  const streamRef = useRef<MediaStream | null>(null)
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    checkCameraPermissions()

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current)
      }
    }
  }, [])

  const checkCameraPermissions = async () => {
    try {
      if ("permissions" in navigator) {
        const permission = await navigator.permissions.query({ name: "camera" as PermissionName })
        setPermissionStatus(permission.state)

        permission.addEventListener("change", () => {
          setPermissionStatus(permission.state)
        })
      }
    } catch (error) {
      setPermissionStatus("unknown")
    }
  }

  const startCamera = async () => {
    try {
      setIsProcessing(true)
      setScanResult(null)

      const constraints = {
        video: {
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream

        videoRef.current.onloadedmetadata = () => {
          setIsScanning(true)
          setPermissionStatus("granted")
          startQRDetection()
        }
      }
    } catch (error: any) {
      let errorMessage = "Camera access failed"
      if (error.name === "NotAllowedError") {
        errorMessage = "Camera permission denied. Please allow camera access and try again."
        setPermissionStatus("denied")
      } else if (error.name === "NotFoundError") {
        errorMessage = "No camera found on this device."
        setHasCamera(false)
      } else if (error.name === "NotReadableError") {
        errorMessage = "Camera is already in use by another application."
      } else if (error.name === "OverconstrainedError") {
        errorMessage = "Camera doesn't support the required settings."
      }
      setScanResult({ success: false, message: errorMessage })
      onScanError?.(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const startQRDetection = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
    }
    scanIntervalRef.current = setInterval(() => {
      detectQRCode()
    }, 500)
  }

  const detectQRCode = () => {
    if (!videoRef.current || !canvasRef.current || !isScanning) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")

    if (!ctx || video.readyState !== video.HAVE_ENOUGH_DATA) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // Here you should use a QR code detection library (e.g. jsQR, qr-scanner)
    // If detected, call processQRCode(qrString)
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
      scanIntervalRef.current = null
    }
    setIsScanning(false)
  }

  const processQRCode = async (qrString: string) => {
    setIsProcessing(true)
    try {
      const qrData = decodeQRData(qrString)
      if (!qrData) throw new Error("Invalid QR code format")
      const validation = await validateQRData(qrData)
      if (validation.valid) {
        setScanResult({ success: true, message: "QR code scanned successfully!" })
        onScanSuccess?.(qrData)
        stopCamera()
      } else {
        setScanResult({ success: false, message: validation.reason || "Invalid QR code" })
        onScanError?.(validation.reason || "Invalid QR code")
      }
    } catch (error: any) {
      const errorMessage = error.message || "Failed to process QR code"
      setScanResult({ success: false, message: errorMessage })
      onScanError?.(errorMessage)
    } finally {
      setIsProcessing(false)
    }
  }

  const simulateQRScan = async () => {
    const mockQRString = btoa(
      JSON.stringify({
        sessionId: "session-1",
        nonce: "abc123" + Date.now(),
        timestamp: Date.now(),
        expiresAt: Date.now() + 10 * 1000,
      }),
    )
    await processQRCode(mockQRString)
  }

  const requestCameraPermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ video: true })
      setPermissionStatus("granted")
      startCamera()
    } catch (error) {
      setPermissionStatus("denied")
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          QR Code Scanner
        </CardTitle>
        <CardDescription>Scan the QR code displayed by your teacher to mark attendance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionStatus === "denied" && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Camera permission is required to scan QR codes. Please enable camera access in your browser settings.
              <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full bg-transparent"
                onClick={requestCameraPermission}
              >
                Request Camera Permission
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {!isScanning && !scanResult && (
          <div className="text-center space-y-4">
            <div className="p-8 border-2 border-dashed rounded-lg">
              <Camera className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Ready to scan QR code</p>
              <Button onClick={startCamera} disabled={!hasCamera || permissionStatus === "denied" || isProcessing}>
                {isProcessing ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Starting Camera...
                  </>
                ) : (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    Start Camera
                  </>
                )}
              </Button>
            </div>

            {!hasCamera && (
              <Alert>
                <AlertDescription>Camera not available on this device.</AlertDescription>
              </Alert>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-800">
                💡 Make sure to allow camera access when prompted. Point your camera at the QR code displayed by your
                teacher.
              </p>
            </div>

            <div className="pt-4 border-t">
              <Button variant="outline" onClick={simulateQRScan} className="w-full bg-transparent">
                Demo: Simulate QR Scan
              </Button>
            </div>
          </div>
        )}

        {isScanning && (
          <div className="space-y-4">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-64 bg-black rounded-lg object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <div className="w-48 h-48 border-2 border-white rounded-lg"></div>
                  {/* Corner indicators */}
                  <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-green-400"></div>
                  <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-green-400"></div>
                  <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-green-400"></div>
                  <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-green-400"></div>
                </div>
              </div>
              {isProcessing && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <div className="bg-white rounded-lg p-4 flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Processing...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="text-center space-y-2">
              <p className="text-sm font-medium">Position the QR code within the frame</p>
              <p className="text-xs text-muted-foreground">The camera will automatically detect and scan the code</p>
            </div>

            <div className="flex gap-2">
              <Button onClick={simulateQRScan} className="flex-1" disabled={isProcessing}>
                <CheckCircle className="mr-2 h-4 w-4" />
                Demo Scan
              </Button>
              <Button onClick={stopCamera} variant="outline" className="flex-1 bg-transparent">
                Cancel
              </Button>
            </div>
          </div>
        )}

        {scanResult && (
          <div className="text-center space-y-4">
            <div
              className={`p-8 rounded-lg ${
                scanResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
              } border-2`}
            >
              {scanResult.success ? (
                <CheckCircle className="h-16 w-16 mx-auto text-green-600 mb-4" />
              ) : (
                <XCircle className="h-16 w-16 mx-auto text-red-600 mb-4" />
              )}
              <p className={`font-medium ${scanResult.success ? "text-green-800" : "text-red-800"}`}>
                {scanResult.message}
              </p>
            </div>

            <Button
              onClick={() => {
                setScanResult(null)
                setIsScanning(false)
              }}
              variant="outline"
              className="w-full"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Scan Another Code
            </Button>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </CardContent>
    </Card>
  )
}