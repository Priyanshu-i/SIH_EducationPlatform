"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { QrCode, RefreshCw, Clock } from "lucide-react"
import { generateQRData, encodeQRData, type Session } from "@/lib/qr-utils"

interface QRGeneratorProps {
  session: Session
  onQRGenerated?: (qrData: string) => void
}

export function QRGenerator({ session, onQRGenerated }: QRGeneratorProps) {
  const [qrToken, setQrToken] = useState<string | null>(null)
  const [qrData, setQrData] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateToken = () => Math.random().toString(36).substr(2, 10)

  // Generate QR URL using external API
  const generateQRUrl = () => {
    if (!session.id || !qrToken) return "/placeholder.svg"
    const qrData = JSON.stringify({ sessionId: session.id, token: qrToken })
    return `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(qrData)}&size=200x200&format=png&margin=10`
  }

  // Refresh QR every 10 seconds
  useEffect(() => {
    let interval: NodeJS.Timeout

    if (timeLeft > 0) {
      interval = setInterval(() => {
        setQrToken(generateToken())
        setTimeLeft((prev) => {
          if (prev <= 2) {
            setQrToken(null)
            return 0
          }
          return prev - 2
        })
      }, 2000)
    }

    return () => clearInterval(interval)
  }, [timeLeft])

  const generateQR = async () => {
    setIsGenerating(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setQrToken(generateToken())
    setTimeLeft(15 * 60) // 15 minutes
    setIsGenerating(false)
    onQRGenerated?.(qrToken ?? "")
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          QR Code Generator
        </CardTitle>
        <CardDescription>
          Generate QR code for {session.subject} - Class {session.classId}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={session.status === "ongoing" ? "default" : "secondary"}>{session.status}</Badge>
            <span className="text-sm text-muted-foreground">{session.mode} mode</span>
          </div>
          {timeLeft > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
          )}
        </div>

        {qrToken ? (
          <div className="space-y-4">
            <div className="flex justify-center p-8 bg-white rounded-lg border-2 border-dashed">
              <div className="text-center">
                <img
                  src={generateQRUrl()}
                  alt="QR Code"
                  className="w-48 h-48 bg-gray-100 rounded-lg mb-4"
                />
                <p className="text-sm text-muted-foreground">QR Code for attendance scanning</p>
              </div>
            </div>

            <div className="text-center space-y-2">
              <p className="text-sm font-medium">Students can scan this QR code to mark attendance</p>
              <p className="text-xs text-muted-foreground">
                Valid for {formatTime(timeLeft)} • Auto-expires for security
              </p>
            </div>

            <Button onClick={generateQR} variant="outline" className="w-full bg-transparent" disabled={isGenerating}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Generate New QR Code
            </Button>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div className="p-8 border-2 border-dashed rounded-lg">
              <QrCode className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active QR code</p>
            </div>

            <Button onClick={generateQR} disabled={isGenerating || session.status !== "ongoing"} className="w-full">
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <QrCode className="mr-2 h-4 w-4" />
                  Generate QR Code
                </>
              )}
            </Button>

            {session.status !== "ongoing" && (
              <p className="text-xs text-muted-foreground">Session must be active to generate QR code</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
