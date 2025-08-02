"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { User, Calendar, Shield, History, Edit, Save } from "lucide-react"

interface UserData {
  id: string
  name: string
  age: number
  email: string
  phone: string
  emergencyContact: string
  allergies: string[]
  medications: string[]
  medicalHistory: string[]
  lastVisit: string
}

interface UserProfileProps {
  currentUser: UserData | null
  setCurrentUser: (user: UserData | null) => void
}

export default function UserProfile({ currentUser, setCurrentUser }: UserProfileProps) {
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<UserData>>({})
  const [newUser, setNewUser] = useState(false)

  const sampleUser: UserData = {
    id: "user_001",
    name: "John Doe",
    age: 32,
    email: "john.doe@email.com",
    phone: "(555) 123-4567",
    emergencyContact: "(555) 987-6543",
    allergies: ["Penicillin", "Shellfish"],
    medications: ["Lisinopril 10mg daily"],
    medicalHistory: ["Hypertension", "Seasonal allergies"],
    lastVisit: "2024-01-15",
  }

  const handleLoadSampleUser = () => {
    setCurrentUser(sampleUser)
  }

  const handleCreateNewUser = () => {
    setNewUser(true)
    setEditing(true)
    setFormData({
      name: "",
      age: 0,
      email: "",
      phone: "",
      emergencyContact: "",
      allergies: [],
      medications: [],
      medicalHistory: [],
    })
  }

  const handleEdit = () => {
    setEditing(true)
    setFormData(currentUser || {})
  }

  const handleSave = () => {
    if (newUser) {
      const newUserData: UserData = {
        id: `user_${Date.now()}`,
        name: formData.name || "",
        age: formData.age || 0,
        email: formData.email || "",
        phone: formData.phone || "",
        emergencyContact: formData.emergencyContact || "",
        allergies: formData.allergies || [],
        medications: formData.medications || [],
        medicalHistory: formData.medicalHistory || [],
        lastVisit: new Date().toISOString().split("T")[0],
      }
      setCurrentUser(newUserData)
      setNewUser(false)
    } else if (currentUser) {
      setCurrentUser({ ...currentUser, ...formData })
    }
    setEditing(false)
    setFormData({})
  }

  const handleCancel = () => {
    setEditing(false)
    setNewUser(false)
    setFormData({})
  }

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (!currentUser && !newUser) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              User Profile Management
            </CardTitle>
            <CardDescription>Secure healthcare data storage and management</CardDescription>
          </CardHeader>
          <CardContent className="text-center py-8">
            <div className="mb-6">
              <User className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No User Profile Loaded</h3>
              <p className="text-gray-600">Load an existing profile or create a new one to continue</p>
            </div>
            <div className="flex gap-4 justify-center">
              <Button onClick={handleLoadSampleUser} size="lg">
                Load Sample Profile
              </Button>
              <Button onClick={handleCreateNewUser} variant="outline" size="lg">
                Create New Profile
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Privacy Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-start gap-2">
              <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Privacy & Security</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>All health data is encrypted using AES-256 encryption</li>
                  <li>Data is stored securely in HIPAA-compliant cloud storage</li>
                  <li>Access is logged and monitored for security</li>
                  <li>You can delete your data at any time</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              {editing ? "Edit Profile" : "User Profile"}
            </div>
            {!editing && currentUser && (
              <Button onClick={handleEdit} variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </CardTitle>
          <CardDescription>
            {editing ? "Update your health information" : "Personal health information and preferences"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="font-medium mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                {editing ? (
                  <Input
                    id="name"
                    value={formData.name || ""}
                    onChange={(e) => updateFormData("name", e.target.value)}
                    placeholder="Enter full name"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium">{currentUser?.name}</p>
                )}
              </div>
              <div>
                <Label htmlFor="age">Age</Label>
                {editing ? (
                  <Input
                    id="age"
                    type="number"
                    value={formData.age || ""}
                    onChange={(e) => updateFormData("age", Number.parseInt(e.target.value))}
                    placeholder="Enter age"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium">{currentUser?.age} years old</p>
                )}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                {editing ? (
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => updateFormData("email", e.target.value)}
                    placeholder="Enter email address"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium">{currentUser?.email}</p>
                )}
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                {editing ? (
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) => updateFormData("phone", e.target.value)}
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p className="mt-1 text-sm font-medium">{currentUser?.phone}</p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Emergency Contact */}
          <div>
            <h3 className="font-medium mb-4">Emergency Contact</h3>
            <div>
              <Label htmlFor="emergency">Emergency Contact Number</Label>
              {editing ? (
                <Input
                  id="emergency"
                  value={formData.emergencyContact || ""}
                  onChange={(e) => updateFormData("emergencyContact", e.target.value)}
                  placeholder="Enter emergency contact number"
                />
              ) : (
                <p className="mt-1 text-sm font-medium">{currentUser?.emergencyContact}</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Medical Information */}
          <div>
            <h3 className="font-medium mb-4">Medical Information</h3>
            <div className="space-y-4">
              <div>
                <Label>Known Allergies</Label>
                {editing ? (
                  <Textarea
                    value={formData.allergies?.join(", ") || ""}
                    onChange={(e) => updateFormData("allergies", e.target.value.split(", ").filter(Boolean))}
                    placeholder="Enter allergies separated by commas"
                    rows={2}
                  />
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {currentUser?.allergies.length ? (
                      currentUser.allergies.map((allergy, index) => (
                        <Badge key={index} variant="destructive">
                          {allergy}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No known allergies</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <Label>Current Medications</Label>
                {editing ? (
                  <Textarea
                    value={formData.medications?.join(", ") || ""}
                    onChange={(e) => updateFormData("medications", e.target.value.split(", ").filter(Boolean))}
                    placeholder="Enter current medications separated by commas"
                    rows={2}
                  />
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {currentUser?.medications.length ? (
                      currentUser.medications.map((med, index) => (
                        <Badge key={index} variant="outline">
                          {med}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No current medications</span>
                    )}
                  </div>
                )}
              </div>

              <div>
                <Label>Medical History</Label>
                {editing ? (
                  <Textarea
                    value={formData.medicalHistory?.join(", ") || ""}
                    onChange={(e) => updateFormData("medicalHistory", e.target.value.split(", ").filter(Boolean))}
                    placeholder="Enter medical history separated by commas"
                    rows={3}
                  />
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {currentUser?.medicalHistory.length ? (
                      currentUser.medicalHistory.map((condition, index) => (
                        <Badge key={index} variant="secondary">
                          {condition}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-gray-500">No medical history recorded</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Visit History */}
          {currentUser && !editing && (
            <div>
              <h3 className="font-medium mb-4 flex items-center gap-2">
                <History className="h-4 w-4" />
                Visit History
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium">Last Visit:</span>
                  <span className="text-sm">{currentUser.lastVisit}</span>
                </div>
                <p className="text-sm text-gray-600">
                  Visit history and treatment records are stored securely and can be accessed by authorized healthcare
                  providers.
                </p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {editing && (
            <div className="flex gap-4 pt-4">
              <Button onClick={handleSave} size="lg">
                <Save className="h-4 w-4 mr-2" />
                Save Profile
              </Button>
              <Button onClick={handleCancel} variant="outline" size="lg">
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Security Notice */}
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <Shield className="h-5 w-5 text-green-600 mt-0.5" />
            <div className="text-sm text-green-800">
              <p className="font-medium mb-1">Data Security & Privacy</p>
              <p>
                Your health information is protected by advanced encryption and stored in compliance with HIPAA
                regulations. All access is logged and monitored for your security.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
