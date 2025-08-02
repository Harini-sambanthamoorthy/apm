"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Camera, Upload, Brain, AlertCircle } from "lucide-react"

interface VitalSigns {
  heartRate: number
  bloodPressure: { systolic: number; diastolic: number }
  temperature: number
  oxygenSaturation: number
}

interface SymptomAnalysisProps {
  vitalSigns: VitalSigns
}

export default function SymptomAnalysis({ vitalSigns }: SymptomAnalysisProps) {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [imageUploaded, setImageUploaded] = useState(false)

  const commonSymptoms = [
    "Headache",
    "Fever",
    "Cough",
    "Sore Throat",
    "Runny Nose",
    "Fatigue",
    "Body Aches",
    "Nausea",
    "Dizziness",
    "Congestion",
    "Sneezing",
    "Chills",
    "Loss of Appetite",
    "Difficulty Sleeping",
  ]

  const injurySymptoms = [
    "Cut/Wound",
    "Bruise",
    "Sprain",
    "Burn",
    "Scrape",
    "Swelling",
    "Pain",
    "Stiffness",
    "Redness",
    "Bleeding",
  ]

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms((prev) => (prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]))
  }

  const analyzeSymptoms = async () => {
    setAnalyzing(true)

    // Simulate AI analysis
    await new Promise((resolve) => setTimeout(resolve, 3000))

    const analysisResult = {
      primaryCondition: getPrimaryCondition(),
      confidence: Math.floor(Math.random() * 20) + 80,
      severity: getSeverity(),
      recommendations: getRecommendations(),
      vitalSignsAnalysis: analyzeVitalSigns(),
    }

    setAnalysis(analysisResult)
    setAnalyzing(false)
  }

  const getPrimaryCondition = () => {
    if (selectedSymptoms.includes("Fever") && selectedSymptoms.includes("Cough")) {
      return "Common Cold/Flu"
    }
    if (selectedSymptoms.includes("Headache") && selectedSymptoms.includes("Fatigue")) {
      return "Tension Headache"
    }
    if (selectedSymptoms.some((s) => injurySymptoms.includes(s))) {
      return "Minor Injury"
    }
    return "General Malaise"
  }

  const getSeverity = () => {
    if (vitalSigns.temperature > 101 || selectedSymptoms.length > 5) {
      return "Moderate"
    }
    return "Mild"
  }

  const getRecommendations = () => {
    const recs = []
    if (selectedSymptoms.includes("Fever")) {
      recs.push("Take fever reducer (acetaminophen/ibuprofen)")
    }
    if (selectedSymptoms.includes("Headache")) {
      recs.push("Rest in a quiet, dark room")
    }
    if (selectedSymptoms.includes("Cough")) {
      recs.push("Stay hydrated, consider cough suppressant")
    }
    recs.push("Get adequate rest")
    recs.push("Monitor symptoms for 24-48 hours")
    return recs
  }

  const analyzeVitalSigns = () => {
    const issues = []
    if (vitalSigns.temperature > 99.5) {
      issues.push("Elevated temperature detected")
    }
    if (vitalSigns.heartRate > 100) {
      issues.push("Elevated heart rate")
    }
    return issues.length > 0 ? issues : ["Vital signs within normal range"]
  }

  const simulateImageUpload = () => {
    setImageUploaded(true)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI-Powered Symptom Analysis
          </CardTitle>
          <CardDescription>Select your symptoms for personalized health assessment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Common Symptoms */}
          <div>
            <h3 className="font-medium mb-3">Common Symptoms</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {commonSymptoms.map((symptom) => (
                <div key={symptom} className="flex items-center space-x-2">
                  <Checkbox
                    id={symptom}
                    checked={selectedSymptoms.includes(symptom)}
                    onCheckedChange={() => handleSymptomToggle(symptom)}
                  />
                  <label htmlFor={symptom} className="text-sm cursor-pointer">
                    {symptom}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Injury Symptoms */}
          <div>
            <h3 className="font-medium mb-3">Injury-Related Symptoms</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {injurySymptoms.map((symptom) => (
                <div key={symptom} className="flex items-center space-x-2">
                  <Checkbox
                    id={symptom}
                    checked={selectedSymptoms.includes(symptom)}
                    onCheckedChange={() => handleSymptomToggle(symptom)}
                  />
                  <label htmlFor={symptom} className="text-sm cursor-pointer">
                    {symptom}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Image Upload for Injury Assessment */}
          <div>
            <h3 className="font-medium mb-3">Injury Image Analysis</h3>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              {!imageUploaded ? (
                <div>
                  <Camera className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600 mb-4">Upload an image of your injury for AI analysis</p>
                  <Button onClick={simulateImageUpload} variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Image
                  </Button>
                </div>
              ) : (
                <div>
                  <div className="w-32 h-32 bg-gray-200 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <span className="text-gray-500">Image Uploaded</span>
                  </div>
                  <Badge variant="default">Image Analysis Complete</Badge>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="font-medium mb-3">Additional Information</h3>
            <Textarea
              placeholder="Describe any additional symptoms or concerns..."
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              rows={3}
            />
          </div>

          {/* Analysis Button */}
          <Button
            onClick={analyzeSymptoms}
            disabled={selectedSymptoms.length === 0 || analyzing}
            size="lg"
            className="w-full"
          >
            {analyzing ? "Analyzing Symptoms..." : "Analyze Symptoms"}
          </Button>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h4 className="font-medium text-sm text-gray-600">Primary Condition</h4>
                <p className="text-lg font-semibold">{analysis.primaryCondition}</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-600">Confidence</h4>
                <p className="text-lg font-semibold">{analysis.confidence}%</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-600">Severity</h4>
                <Badge variant={analysis.severity === "Mild" ? "default" : "destructive"}>{analysis.severity}</Badge>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Vital Signs Analysis</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {analysis.vitalSignsAnalysis.map((item: string, index: number) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-2">Recommendations</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                {analysis.recommendations.map((rec: string, index: number) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
