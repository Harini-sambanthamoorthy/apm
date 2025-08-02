"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Activity, Mic, Camera, Pill, User, Shield, Stethoscope, Brain, Package } from "lucide-react"
import HealthMonitoring from "@/components/health-monitoring"
import SymptomAnalysis from "@/components/symptom-analysis"
import TreatmentRecommendations from "@/components/treatment-recommendations"
import MedicationDispenser from "@/components/medication-dispenser"
import UserProfile from "@/components/user-profile"
import VoiceInterface from "@/components/voice-interface"

export default function AutomatedPharmacyMachine() {
  const [currentUser, setCurrentUser] = useState(null)
  const [systemStatus, setSystemStatus] = useState("ready")
  const [activeSession, setActiveSession] = useState(false)

  const [vitalSigns, setVitalSigns] = useState({
    heartRate: 0,
    bloodPressure: { systolic: 0, diastolic: 0 },
    temperature: 0,
    oxygenSaturation: 0,
  })

  const startSession = () => {
    setActiveSession(true)
    setSystemStatus("scanning")
  }

  const endSession = () => {
    setActiveSession(false)
    setSystemStatus("ready")
    setCurrentUser(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Automated Pharmacy Machine</h1>
          <p className="text-lg text-gray-600 mb-4">Advanced Healthcare Solution for Minor Ailments</p>
          <div className="flex justify-center items-center gap-4">
            <Badge variant={systemStatus === "ready" ? "default" : "secondary"}>
              System Status: {systemStatus.toUpperCase()}
            </Badge>
            {activeSession && (
              <Badge variant="outline" className="text-green-600">
                Session Active
              </Badge>
            )}
          </div>
        </div>

        {/* Main Interface */}
        {!activeSession ? (
          <div className="text-center">
            <Card className="max-w-md mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Stethoscope className="h-6 w-6" />
                  Welcome to APM
                </CardTitle>
                <CardDescription>Touch the screen or say "Start Health Check" to begin</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={startSession} size="lg" className="w-full mb-4">
                  Start Health Assessment
                </Button>
                <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    Vital Signs Monitoring
                  </div>
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4" />
                    AI Diagnostics
                  </div>
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    Image Analysis
                  </div>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Medication Dispensing
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Tabs defaultValue="monitoring" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="monitoring">
                <Heart className="h-4 w-4 mr-2" />
                Monitoring
              </TabsTrigger>
              <TabsTrigger value="symptoms">
                <Activity className="h-4 w-4 mr-2" />
                Symptoms
              </TabsTrigger>
              <TabsTrigger value="treatment">
                <Brain className="h-4 w-4 mr-2" />
                Treatment
              </TabsTrigger>
              <TabsTrigger value="dispenser">
                <Pill className="h-4 w-4 mr-2" />
                Dispenser
              </TabsTrigger>
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
              <TabsTrigger value="voice">
                <Mic className="h-4 w-4 mr-2" />
                Voice
              </TabsTrigger>
            </TabsList>

            <TabsContent value="monitoring">
              <HealthMonitoring
                vitalSigns={vitalSigns}
                setVitalSigns={setVitalSigns}
                onComplete={() => setSystemStatus("analysis")}
              />
            </TabsContent>

            <TabsContent value="symptoms">
              <SymptomAnalysis vitalSigns={vitalSigns} />
            </TabsContent>

            <TabsContent value="treatment">
              <TreatmentRecommendations vitalSigns={vitalSigns} />
            </TabsContent>

            <TabsContent value="dispenser">
              <MedicationDispenser />
            </TabsContent>

            <TabsContent value="profile">
              <UserProfile currentUser={currentUser} setCurrentUser={setCurrentUser} />
            </TabsContent>

            <TabsContent value="voice">
              <VoiceInterface />
            </TabsContent>
          </Tabs>
        )}

        {/* Session Controls */}
        {activeSession && (
          <div className="fixed bottom-4 right-4">
            <Button onClick={endSession} variant="destructive" size="lg">
              End Session
            </Button>
          </div>
        )}

        {/* Security Notice */}
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
            <Shield className="h-4 w-4" />
            All health data is encrypted and stored securely
          </div>
        </div>
      </div>
    </div>
  )
}
