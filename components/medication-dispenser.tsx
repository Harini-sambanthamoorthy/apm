"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Package,
  CheckCircle,
  Clock,
  AlertCircle,
  Pill,
  LigatureIcon as Bandage,
  Thermometer,
  Droplets,
} from "lucide-react"

interface MedicationItem {
  id: string
  name: string
  type: "medication" | "supply"
  quantity: number
  available: number
  icon: any
  description: string
  price: number
}

export default function MedicationDispenser() {
  const [dispensing, setDispensing] = useState(false)
  const [dispensedItems, setDispensedItems] = useState<string[]>([])
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [dispensingProgress, setDispensingProgress] = useState(0)

  const availableItems: MedicationItem[] = [
    {
      id: "acetaminophen",
      name: "Acetaminophen 500mg",
      type: "medication",
      quantity: 20,
      available: 15,
      icon: Pill,
      description: "Pain reliever and fever reducer",
      price: 8.99,
    },
    {
      id: "ibuprofen",
      name: "Ibuprofen 400mg",
      type: "medication",
      quantity: 20,
      available: 12,
      icon: Pill,
      description: "Anti-inflammatory pain reliever",
      price: 9.99,
    },
    {
      id: "throat-lozenges",
      name: "Throat Lozenges",
      type: "medication",
      quantity: 12,
      available: 8,
      icon: Pill,
      description: "Soothing throat relief",
      price: 5.99,
    },
    {
      id: "bandages",
      name: "Adhesive Bandages",
      type: "supply",
      quantity: 10,
      available: 10,
      icon: Bandage,
      description: "Assorted sizes for wound care",
      price: 4.99,
    },
    {
      id: "thermometer",
      name: "Digital Thermometer",
      type: "supply",
      quantity: 1,
      available: 3,
      icon: Thermometer,
      description: "Accurate temperature measurement",
      price: 12.99,
    },
    {
      id: "hand-sanitizer",
      name: "Hand Sanitizer",
      type: "supply",
      quantity: 1,
      available: 5,
      icon: Droplets,
      description: "70% alcohol hand sanitizer",
      price: 3.99,
    },
  ]

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]))
  }

  const dispenseItems = async () => {
    if (selectedItems.length === 0) return

    setDispensing(true)
    setDispensingProgress(0)

    // Simulate dispensing process
    for (let i = 0; i <= 100; i += 10) {
      setDispensingProgress(i)
      await new Promise((resolve) => setTimeout(resolve, 200))
    }

    setDispensedItems([...dispensedItems, ...selectedItems])
    setSelectedItems([])
    setDispensing(false)
    setDispensingProgress(0)
  }

  const getTotalCost = () => {
    return selectedItems.reduce((total, itemId) => {
      const item = availableItems.find((i) => i.id === itemId)
      return total + (item?.price || 0)
    }, 0)
  }

  const getItemStatus = (item: MedicationItem) => {
    if (dispensedItems.includes(item.id)) {
      return { status: "dispensed", color: "default", text: "Dispensed" }
    }
    if (item.available === 0) {
      return { status: "out-of-stock", color: "destructive", text: "Out of Stock" }
    }
    if (item.available < 5) {
      return { status: "low-stock", color: "secondary", text: "Low Stock" }
    }
    return { status: "available", color: "default", text: "Available" }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Automated Medication Dispenser
          </CardTitle>
          <CardDescription>Select medications and supplies for automated dispensing</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Dispenser Status */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Dispenser Online</span>
              </div>
              <Badge variant="outline" className="text-green-700">
                All Systems Operational
              </Badge>
            </div>
          </div>

          {/* Available Items */}
          <div className="grid gap-4 mb-6">
            {availableItems.map((item) => {
              const status = getItemStatus(item)
              const Icon = item.icon
              const isSelected = selectedItems.includes(item.id)
              const isDispensed = dispensedItems.includes(item.id)

              return (
                <Card
                  key={item.id}
                  className={`cursor-pointer transition-all ${
                    isSelected ? "ring-2 ring-blue-500 bg-blue-50" : ""
                  } ${isDispensed ? "opacity-60" : ""}`}
                  onClick={() => !isDispensed && item.available > 0 && toggleItemSelection(item.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${item.type === "medication" ? "bg-blue-100" : "bg-green-100"}`}
                        >
                          <Icon
                            className={`h-5 w-5 ${item.type === "medication" ? "text-blue-600" : "text-green-600"}`}
                          />
                        </div>
                        <div>
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-gray-600">{item.description}</p>
                          <div className="flex items-center gap-4 mt-1 text-sm">
                            <span>Qty: {item.quantity}</span>
                            <span>Available: {item.available}</span>
                            <span className="font-medium">${item.price}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={status.color as any}>{status.text}</Badge>
                        {isSelected && <CheckCircle className="h-5 w-5 text-blue-600" />}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Selection Summary */}
          {selectedItems.length > 0 && (
            <Card className="mb-6 border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Selected Items ({selectedItems.length})</h4>
                <div className="space-y-2 mb-4">
                  {selectedItems.map((itemId) => {
                    const item = availableItems.find((i) => i.id === itemId)
                    return item ? (
                      <div key={itemId} className="flex justify-between items-center text-sm">
                        <span>{item.name}</span>
                        <span>${item.price}</span>
                      </div>
                    ) : null
                  })}
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-blue-200">
                  <span className="font-medium">Total Cost:</span>
                  <span className="font-bold text-lg">${getTotalCost().toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Dispensing Progress */}
          {dispensing && (
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="text-center mb-4">
                  <Clock className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                  <h4 className="font-medium">Dispensing Items...</h4>
                  <p className="text-sm text-gray-600">Please wait while items are prepared</p>
                </div>
                <Progress value={dispensingProgress} className="w-full" />
                <div className="text-center mt-2 text-sm text-gray-600">{dispensingProgress}% Complete</div>
              </CardContent>
            </Card>
          )}

          {/* Dispensed Items */}
          {dispensedItems.length > 0 && (
            <Card className="mb-6 border-green-200 bg-green-50">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Dispensed Items
                </h4>
                <div className="space-y-2">
                  {dispensedItems.map((itemId) => {
                    const item = availableItems.find((i) => i.id === itemId)
                    return item ? (
                      <div key={itemId} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span>{item.name}</span>
                      </div>
                    ) : null
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={dispenseItems}
              disabled={selectedItems.length === 0 || dispensing}
              size="lg"
              className="flex-1"
            >
              {dispensing ? "Dispensing..." : `Dispense Selected Items (${selectedItems.length})`}
            </Button>
            {selectedItems.length > 0 && (
              <Button variant="outline" onClick={() => setSelectedItems([])} size="lg">
                Clear Selection
              </Button>
            )}
          </div>

          {/* Safety Notice */}
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Important Safety Information:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Read all medication labels and instructions carefully</li>
                  <li>Do not exceed recommended dosages</li>
                  <li>Consult a healthcare provider if symptoms persist</li>
                  <li>Keep medications away from children</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
