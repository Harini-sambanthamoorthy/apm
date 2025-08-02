"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mic, MicOff, Volume2, VolumeX, MessageCircle, Settings } from "lucide-react"

export default function VoiceInterface() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [currentCommand, setCurrentCommand] = useState("")
  const [conversation, setConversation] = useState<
    Array<{
      type: "user" | "system"
      message: string
      timestamp: string
    }>
  >([])

  const voiceCommands = [
    "Start health check",
    "Show my vital signs",
    "Analyze symptoms",
    "Dispense medication",
    "Emergency help",
    "Read instructions",
    "Repeat last message",
    "End session",
  ]

  const systemResponses = {
    "start health check": "Starting health assessment. Please place your hand on the sensor pad.",
    "show my vital signs": "Displaying your current vital signs on the screen.",
    "analyze symptoms": "Opening symptom analysis. Please describe your symptoms.",
    "dispense medication": "Opening medication dispenser. What medication do you need?",
    "emergency help": "Contacting emergency services. Please stay calm.",
    "read instructions": "Reading medication instructions aloud.",
    "repeat last message": "Repeating the last system message.",
    "end session": "Ending your session. Thank you for using the Automated Pharmacy Machine.",
  }

  const startListening = () => {
    setIsListening(true)
    setCurrentCommand("")

    // Simulate voice recognition
    setTimeout(() => {
      const randomCommand = voiceCommands[Math.floor(Math.random() * voiceCommands.length)]
      setCurrentCommand(randomCommand)
      handleVoiceCommand(randomCommand)
      setIsListening(false)
    }, 3000)
  }

  const stopListening = () => {
    setIsListening(false)
    setCurrentCommand("")
  }

  const handleVoiceCommand = (command: string) => {
    const timestamp = new Date().toLocaleTimeString()

    // Add user message
    setConversation((prev) => [
      ...prev,
      {
        type: "user",
        message: command,
        timestamp,
      },
    ])

    // Generate system response
    const response =
      systemResponses[command.toLowerCase() as keyof typeof systemResponses] ||
      "I didn't understand that command. Please try again or use the touchscreen interface."

    setTimeout(() => {
      setConversation((prev) => [
        ...prev,
        {
          type: "system",
          message: response,
          timestamp: new Date().toLocaleTimeString(),
        },
      ])

      if (voiceEnabled) {
        speakResponse(response)
      }
    }, 1000)
  }

  const speakResponse = (text: string) => {
    setIsSpeaking(true)

    // Simulate text-to-speech
    setTimeout(() => {
      setIsSpeaking(false)
    }, text.length * 50) // Simulate speaking duration
  }

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled)
  }

  const clearConversation = () => {
    setConversation([])
  }

  useEffect(() => {
    // Add welcome message on component mount
    if (conversation.length === 0) {
      setConversation([
        {
          type: "system",
          message: 'Voice interface activated. Say "Start health check" or touch the microphone button to begin.',
          timestamp: new Date().toLocaleTimeString(),
        },
      ])
    }
  }, [])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Voice-Activated Interface
          </CardTitle>
          <CardDescription>Hands-free interaction using voice commands and audio feedback</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Voice Controls */}
          <div className="flex items-center justify-center gap-4">
            <Button
              onClick={isListening ? stopListening : startListening}
              size="lg"
              variant={isListening ? "destructive" : "default"}
              className="h-20 w-20 rounded-full"
            >
              {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </Button>
            <div className="text-center">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={isListening ? "default" : "secondary"}>{isListening ? "Listening..." : "Ready"}</Badge>
                {isSpeaking && <Badge variant="outline">Speaking</Badge>}
              </div>
              <p className="text-sm text-gray-600">
                {isListening ? "Speak your command now" : "Press to activate voice command"}
              </p>
            </div>
          </div>

          {/* Current Command */}
          {currentCommand && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4 text-center">
                <p className="text-sm text-blue-600 mb-1">Recognized Command:</p>
                <p className="font-medium text-blue-800">"{currentCommand}"</p>
              </CardContent>
            </Card>
          )}

          {/* Voice Settings */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              {voiceEnabled ? (
                <Volume2 className="h-5 w-5 text-green-600" />
              ) : (
                <VolumeX className="h-5 w-5 text-gray-400" />
              )}
              <span className="font-medium">Audio Feedback</span>
            </div>
            <Button onClick={toggleVoice} variant={voiceEnabled ? "default" : "outline"} size="sm">
              {voiceEnabled ? "Enabled" : "Disabled"}
            </Button>
          </div>

          {/* Available Commands */}
          <div>
            <h3 className="font-medium mb-3">Available Voice Commands</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {voiceCommands.map((command, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleVoiceCommand(command)}
                >
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">"{command}"</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conversation History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Conversation History
            </div>
            <Button onClick={clearConversation} variant="outline" size="sm">
              Clear History
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {conversation.map((message, index) => (
              <div key={index} className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.type === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="text-sm">{message.message}</p>
                  <p className={`text-xs mt-1 ${message.type === "user" ? "text-blue-100" : "text-gray-500"}`}>
                    {message.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {conversation.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No conversation history yet. Start by using a voice command.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Accessibility Features */}
      <Card className="border-purple-200 bg-purple-50">
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <Settings className="h-5 w-5 text-purple-600 mt-0.5" />
            <div className="text-sm text-purple-800">
              <p className="font-medium mb-1">Accessibility Features</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Voice commands for hands-free operation</li>
                <li>Audio feedback for visually impaired users</li>
                <li>Large button interface for easy interaction</li>
                <li>Multiple language support available</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
