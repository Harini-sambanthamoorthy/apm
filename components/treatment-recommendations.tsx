"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Pill, Clock, AlertTriangle, CheckCircle, Info, Heart, Thermometer } from "lucide-react"

interface VitalSigns {
  heartRate: number
  bloodPressure: { systolic: number; diastolic: number }
  temperature: number
  oxygenSaturation: number
}

interface TreatmentRecommendationsProps {
  vitalSigns: VitalSigns
}

interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
  purpose: string
  warnings: string[]
  available: boolean
}

interface Treatment {
  category: string
  medications: Medication[]
  nonPharmacological: string[]
  followUp: string[]
}

export default function TreatmentRecommendations({ vitalSigns }: TreatmentRecommendationsProps) {
  const [treatment, setTreatment] = useState<Treatment | null>(null)
  const [generating, setGenerating] = useState(false)
  const [selectedMedications, setSelectedMedications] = useState<string[]>([])

  const generateTreatment = async () => {
    setGenerating(true)

    // Simulate AI treatment generation
    await new Promise((resolve) => setTimeout(resolve, 2500))

    const treatmentPlan = generateTreatmentPlan()
    setTreatment(treatmentPlan)
    setGenerating(false)
  }

  const generateTreatmentPlan = (): Treatment => {
    const hasFever = vitalSigns.temperature > 99.5
    const hasHighBP = vitalSigns.bloodPressure.systolic > 140
    const hasHighHR = vitalSigns.heartRate > 100

    let category = "General Wellness"
    const medications: Medication[] = []
    const nonPharmacological: string[] = []
    const followUp: string[] = []

    if (hasFever) {
      category = "Fever Management"
      medications.push({
        name: "Acetaminophen",
        dosage: "500mg",
        frequency: "Every 6 hours",
        duration: "3-5 days",
        purpose: "Reduce fever and pain",
        warnings: ["Do not exceed 3000mg per day", "Avoid alcohol"],
        available: true,
      })
      medications.push({
        name: "Ibuprofen",
        dosage: "400mg",
        frequency: "Every 8 hours",
        duration: "3-5 days",
        purpose: "Reduce fever and inflammation",
        warnings: ["Take with food", "Avoid if stomach issues"],
        available: true,
      })
      nonPharmacological.push("Increase fluid intake")
      nonPharmacological.push("Rest in cool environment")
      nonPharmacological.push("Use cool compresses")
    }

    if (hasHighBP || hasHighHR) {
      category = "Cardiovascular Support"
      nonPharmacological.push("Deep breathing exercises")
      nonPharmacological.push("Reduce caffeine intake")
      nonPharmacological.push("Light physical activity")
      followUp.push("Monitor blood pressure daily")
    }

    // Add general medications
    medications.push({
      name: "Multivitamin",
      dosage: "1 tablet",
      frequency: "Once daily",
      duration: "Ongoing",
      purpose: "General health support",
      warnings: ["Take with food for better absorption"],
      available: true,
    })

    medications.push({
      name: "Throat Lozenges",
      dosage: "1 lozenge",
      frequency: "As needed",
      duration: "2-3 days",
      purpose: "Soothe throat irritation",
      warnings: ["Do not exceed 6 per day"],
      available: true,
    })

    // Add general recommendations
    nonPharmacological.push("Maintain adequate hydration (8-10 glasses water/day)")
    nonPharmacological.push("Get 7-9 hours of sleep")
    nonPharmacological.push("Eat nutritious, balanced meals")

    followUp.push("Return if symptoms worsen")
    followUp.push("Seek medical attention if fever exceeds 103°F")
    followUp.push("Monitor symptoms for 48-72 hours")

    return {
      category,
      medications,
      nonPharmacological,
      followUp,
    }
  }

  const toggleMedication = (medicationName: string) => {
    setSelectedMedications((prev) =>
      prev.includes(medicationName) ? prev.filter((m) => m !== medicationName) : [...prev, medicationName],
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Pill className="h-5 w-5" />
            Personalized Treatment Recommendations
          </CardTitle>
          <CardDescription>AI-generated treatment plan based on your vital signs and symptoms</CardDescription>
        </CardHeader>
        <CardContent>
          {!treatment ? (
            <div className="text-center py-8">
              <div className="mb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center">
                    <Heart className="h-8 w-8 mx-auto text-red-500 mb-2" />
                    <div className="text-sm font-medium">Heart Rate</div>
                    <div className="text-lg">{vitalSigns.heartRate} bpm</div>
                  </div>
                  <div className="text-center">
                    <Thermometer className="h-8 w-8 mx-auto text-orange-500 mb-2" />
                    <div className="text-sm font-medium">Temperature</div>
                    <div className="text-lg">{vitalSigns.temperature}°F</div>
                  </div>
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto bg-blue-500 rounded mb-2 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">BP</span>
                    </div>
                    <div className="text-sm font-medium">Blood Pressure</div>
                    <div className="text-lg">
                      {vitalSigns.bloodPressure.systolic}/{vitalSigns.bloodPressure.diastolic}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-8 h-8 mx-auto bg-cyan-500 rounded mb-2 flex items-center justify-center">
                      <span className="text-white text-xs font-bold">O₂</span>
                    </div>
                    <div className="text-sm font-medium">Oxygen Sat</div>
                    <div className="text-lg">{vitalSigns.oxygenSaturation}%</div>
                  </div>
                </div>
              </div>
              <Button onClick={generateTreatment} disabled={generating} size="lg">
                {generating ? "Generating Treatment Plan..." : "Generate Treatment Plan"}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Treatment Category */}
              <div className="text-center">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  {treatment.category}
                </Badge>
              </div>

              {/* Medications */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  Recommended Medications
                </h3>
                <div className="grid gap-4">
                  {treatment.medications.map((med, index) => (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{med.name}</h4>
                            <p className="text-gray-600">{med.purpose}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {med.available && <Badge variant="default">Available</Badge>}
                            <Button
                              variant={selectedMedications.includes(med.name) ? "default" : "outline"}
                              size="sm"
                              onClick={() => toggleMedication(med.name)}
                            >
                              {selectedMedications.includes(med.name) ? (
                                <>
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Selected
                                </>
                              ) : (
                                "Select"
                              )}
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-3 text-sm">
                          <div>
                            <span className="font-medium">Dosage:</span> {med.dosage}
                          </div>
                          <div>
                            <span className="font-medium">Frequency:</span> {med.frequency}
                          </div>
                          <div>
                            <span className="font-medium">Duration:</span> {med.duration}
                          </div>
                        </div>

                        {med.warnings.length > 0 && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="h-4 w-4 text-yellow-600" />
                              <span className="font-medium text-yellow-800">Warnings</span>
                            </div>
                            <ul className="text-sm text-yellow-700 list-disc list-inside">
                              {med.warnings.map((warning, idx) => (
                                <li key={idx}>{warning}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Non-Pharmacological Treatments */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Non-Pharmacological Treatments
                </h3>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <ul className="space-y-2">
                    {treatment.nonPharmacological.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-green-800">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Follow-up Instructions */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Follow-up Instructions
                </h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <ul className="space-y-2">
                    {treatment.followUp.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span className="text-blue-800">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Buttons */}
              {selectedMedications.length > 0 && (
                <div className="text-center pt-4">
                  <Button size="lg" className="mr-4">
                    Proceed to Medication Dispenser
                  </Button>
                  <Button variant="outline" size="lg">
                    Save Treatment Plan
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
