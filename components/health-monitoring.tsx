"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Heart, Thermometer, Activity, Droplets } from "lucide-react"

interface VitalSigns {
  heartRate: number
  bloodPressure: { systolic: number; diastolic: number }
  temperature: number
  oxygenSaturation: number
}

interface HealthMonitoringProps {
  vitalSigns: VitalSigns
  setVitalSigns: (signs: VitalSigns) => void
  onComplete: () => void
}

export default function HealthMonitoring({ vitalSigns, setVitalSigns, onComplete }: HealthMonitoringProps) {
  const [scanning, setScanning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentScan, setCurrentScan] = useState("")

  const startVitalScan = async () => {
    setScanning(true)
    setProgress(0)

    const scanSteps = [
      { name: "Heart Rate", duration: 2000 },
      { name: "Blood Pressure", duration: 3000 },
      { name: "Temperature", duration: 1500 },
      { name: "Oxygen Saturation", duration: 2000 },
    ]

    let totalProgress = 0
    const stepProgress = 100 / scanSteps.length

    for (const step of scanSteps) {
      setCurrentScan(step.name)

      await new Promise((resolve) => {
        const interval = setInterval(() => {
          totalProgress += stepProgress / (step.duration / 100)
          setProgress(Math.min(totalProgress, (scanSteps.indexOf(step) + 1) * stepProgress))
        }, 100)

        setTimeout(() => {
          clearInterval(interval)
          resolve(null)
        }, step.duration)
      })
    }

    // Simulate realistic vital signs
    const newVitalSigns = {
      heartRate: Math.floor(Math.random() * 40) + 60, // 60-100 bpm
      bloodPressure: {
        systolic: Math.floor(Math.random() * 40) + 110, // 110-150
        diastolic: Math.floor(Math.random() * 20) + 70, // 70-90
      },
      temperature: Math.round((Math.random() * 2 + 97) * 10) / 10, // 97-99°F
      oxygenSaturation: Math.floor(Math.random() * 5) + 95, // 95-100%
    }

    setVitalSigns(newVitalSigns)
    setScanning(false)
    setCurrentScan("")
    setProgress(100)
    onComplete()
  }

  const getVitalStatus = (type: string, value: number | { systolic: number; diastolic: number }) => {
    switch (type) {
      case "heartRate":
        const hr = value as number
        if (hr < 60) return { status: "Low", color: "destructive" }
        if (hr > 100) return { status: "High", color: "destructive" }
        return { status: "Normal", color: "default" }

      case "bloodPressure":
        const bp = value as { systolic: number; diastolic: number }
        if (bp.systolic > 140 || bp.diastolic > 90) return { status: "High", color: "destructive" }
        if (bp.systolic < 90 || bp.diastolic < 60) return { status: "Low", color: "destructive" }
        return { status: "Normal", color: "default" }

      case "temperature":
        const temp = value as number
        if (temp > 99.5) return { status: "Fever", color: "destructive" }
        if (temp < 97) return { status: "Low", color: "destructive" }
        return { status: "Normal", color: "default" }

      case "oxygenSaturation":
        const o2 = value as number
        if (o2 < 95) return { status: "Low", color: "destructive" }
        return { status: "Normal", color: "default" }

      default:
        return { status: "Unknown", color: "secondary" }
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Vital Signs Monitoring
          </CardTitle>
          <CardDescription>Non-invasive health monitoring using advanced sensors</CardDescription>
        </CardHeader>
        <CardContent>
          {!scanning && vitalSigns.heartRate === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">Place your hand on the sensor pad and remain still</p>
              <Button onClick={startVitalScan} size="lg">
                Start Vital Signs Scan
              </Button>
            </div>
          ) : scanning ? (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-lg font-medium">Scanning: {currentScan}</p>
                <p className="text-sm text-gray-600">Please remain still...</p>
              </div>
              <Progress value={progress} className="w-full" />
              <div className="text-center text-sm text-gray-500">{Math.round(progress)}% Complete</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Heart Rate */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" />
                      <span className="font-medium">Heart Rate</span>
                    </div>
                    <Badge variant={getVitalStatus("heartRate", vitalSigns.heartRate).color as any}>
                      {getVitalStatus("heartRate", vitalSigns.heartRate).status}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">{vitalSigns.heartRate}</span>
                    <span className="text-gray-600 ml-1">bpm</span>
                  </div>
                </CardContent>
              </Card>

              {/* Blood Pressure */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">Blood Pressure</span>
                    </div>
                    <Badge variant={getVitalStatus("bloodPressure", vitalSigns.bloodPressure).color as any}>
                      {getVitalStatus("bloodPressure", vitalSigns.bloodPressure).status}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">
                      {vitalSigns.bloodPressure.systolic}/{vitalSigns.bloodPressure.diastolic}
                    </span>
                    <span className="text-gray-600 ml-1">mmHg</span>
                  </div>
                </CardContent>
              </Card>

              {/* Temperature */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-5 w-5 text-orange-500" />
                      <span className="font-medium">Temperature</span>
                    </div>
                    <Badge variant={getVitalStatus("temperature", vitalSigns.temperature).color as any}>
                      {getVitalStatus("temperature", vitalSigns.temperature).status}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">{vitalSigns.temperature}</span>
                    <span className="text-gray-600 ml-1">°F</span>
                  </div>
                </CardContent>
              </Card>

              {/* Oxygen Saturation */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Droplets className="h-5 w-5 text-cyan-500" />
                      <span className="font-medium">Oxygen Saturation</span>
                    </div>
                    <Badge variant={getVitalStatus("oxygenSaturation", vitalSigns.oxygenSaturation).color as any}>
                      {getVitalStatus("oxygenSaturation", vitalSigns.oxygenSaturation).status}
                    </Badge>
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">{vitalSigns.oxygenSaturation}</span>
                    <span className="text-gray-600 ml-1">%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
