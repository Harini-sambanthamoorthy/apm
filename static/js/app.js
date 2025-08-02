// Global variables
let currentSession = null
let vitalSigns = {}
let selectedSymptoms = []
let selectedMedications = []
let currentUser = null
let isListening = false
let audioEnabled = true
let conversation = []

// DOM elements
const welcomeScreen = document.getElementById("welcomeScreen")
const mainInterface = document.getElementById("mainInterface")
const startSessionBtn = document.getElementById("startSessionBtn")
const endSessionBtn = document.getElementById("endSessionBtn")
const systemStatus = document.getElementById("systemStatus")
const sessionStatus = document.getElementById("sessionStatus")
const loadingOverlay = document.getElementById("loadingOverlay")
const loadingText = document.getElementById("loadingText")

// Initialize the application
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
  setupEventListeners()
  populateSymptoms()
  populateVoiceCommands()
  loadMedications()
})

function initializeApp() {
  // Initialize conversation with welcome message
  conversation = [
    {
      type: "system",
      message: 'Voice interface activated. Say "Start health check" or touch the microphone button to begin.',
      timestamp: new Date().toLocaleTimeString(),
    },
  ]
  updateConversationDisplay()
}

function setupEventListeners() {
  // Session management
  startSessionBtn.addEventListener("click", startSession)
  endSessionBtn.addEventListener("click", endSession)

  // Navigation tabs
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", function () {
      switchTab(this.dataset.tab)
    })
  })

  // Vital signs monitoring
  document.getElementById("startVitalScan").addEventListener("click", startVitalScan)

  // Symptoms analysis
  document.getElementById("analyzeSymptoms").addEventListener("click", analyzeSymptoms)
  document.getElementById("uploadImageBtn").addEventListener("click", simulateImageUpload)

  // Treatment recommendations
  document.getElementById("generateTreatment").addEventListener("click", generateTreatment)

  // Medication dispenser
  document.getElementById("dispenseSelected").addEventListener("click", dispenseSelectedMedications)
  document.getElementById("clearSelection").addEventListener("click", clearMedicationSelection)

  // User profile
  document.getElementById("loadSampleProfile").addEventListener("click", loadSampleProfile)
  document.getElementById("createNewProfile").addEventListener("click", createNewProfile)

  // Voice interface
  document.getElementById("voiceButton").addEventListener("click", toggleVoiceListening)
  document.getElementById("toggleAudio").addEventListener("click", toggleAudioFeedback)
  document.getElementById("clearHistory").addEventListener("click", clearConversationHistory)
}

// Session Management
async function startSession() {
  showLoading("Starting new session...")

  try {
    const response = await fetch("/start_session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    if (data.success) {
      currentSession = data.session_id
      welcomeScreen.style.display = "none"
      mainInterface.style.display = "block"
      endSessionBtn.style.display = "block"
      systemStatus.textContent = "System Status: ACTIVE"
      sessionStatus.style.display = "inline-block"
      sessionStatus.textContent = "Session Active"
    }
  } catch (error) {
    console.error("Error starting session:", error)
    alert("Failed to start session. Please try again.")
  } finally {
    hideLoading()
  }
}

async function endSession() {
  showLoading("Ending session...")

  try {
    const response = await fetch("/end_session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (response.ok) {
      currentSession = null
      vitalSigns = {}
      selectedSymptoms = []
      selectedMedications = []

      welcomeScreen.style.display = "block"
      mainInterface.style.display = "none"
      endSessionBtn.style.display = "none"
      systemStatus.textContent = "System Status: READY"
      sessionStatus.style.display = "none"

      // Reset all displays
      resetAllDisplays()
    }
  } catch (error) {
    console.error("Error ending session:", error)
  } finally {
    hideLoading()
  }
}

// Navigation
function switchTab(tabName) {
  // Update tab buttons
  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.classList.remove("active")
  })
  document.querySelector(`[data-tab="${tabName}"]`).classList.add("active")

  // Update tab content
  document.querySelectorAll(".tab-pane").forEach((pane) => {
    pane.classList.remove("active")
  })
  document.getElementById(tabName).classList.add("active")

  // Update vital signs summary in treatment tab
  if (tabName === "treatment" && vitalSigns.heart_rate) {
    updateVitalSummary()
  }
}

// Vital Signs Monitoring
async function startVitalScan() {
  const scanArea = document.getElementById("vitalScanArea")
  const scanningArea = document.getElementById("scanningArea")
  const resultsArea = document.getElementById("vitalResults")
  const progressBar = document.getElementById("scanProgress")
  const progressText = document.getElementById("progressText")
  const scanningText = document.getElementById("scanningText")

  scanArea.style.display = "none"
  scanningArea.style.display = "block"
  resultsArea.style.display = "none"

  const scanSteps = [
    { name: "Heart Rate", duration: 2000 },
    { name: "Blood Pressure", duration: 3000 },
    { name: "Temperature", duration: 1500 },
    { name: "Oxygen Saturation", duration: 2000 },
  ]

  const totalProgress = 0
  const stepProgress = 100 / scanSteps.length

  for (let i = 0; i < scanSteps.length; i++) {
    const step = scanSteps[i]
    scanningText.textContent = `Scanning: ${step.name}`

    await new Promise((resolve) => {
      const startTime = Date.now()
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime
        const stepProgressPercent = Math.min((elapsed / step.duration) * stepProgress, stepProgress)
        const currentProgress = i * stepProgress + stepProgressPercent

        progressBar.style.width = `${currentProgress}%`
        progressText.textContent = `${Math.round(currentProgress)}% Complete`

        if (elapsed >= step.duration) {
          clearInterval(interval)
          resolve()
        }
      }, 50)
    })
  }

  // Get vital signs from server
  try {
    const response = await fetch("/scan_vitals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    if (data.success) {
      vitalSigns = data.vital_signs
      displayVitalSigns()
      scanningArea.style.display = "none"
      resultsArea.style.display = "block"
    }
  } catch (error) {
    console.error("Error scanning vitals:", error)
    alert("Failed to scan vital signs. Please try again.")
    scanArea.style.display = "block"
    scanningArea.style.display = "none"
  }
}

function displayVitalSigns() {
  document.getElementById("heartRate").textContent = vitalSigns.heart_rate
  document.getElementById("bloodPressure").textContent =
    `${vitalSigns.blood_pressure.systolic}/${vitalSigns.blood_pressure.diastolic}`
  document.getElementById("temperature").textContent = vitalSigns.temperature
  document.getElementById("oxygenSat").textContent = vitalSigns.oxygen_saturation

  // Update status badges
  updateVitalStatus("hrStatus", "heartRate", vitalSigns.heart_rate)
  updateVitalStatus("bpStatus", "bloodPressure", vitalSigns.blood_pressure)
  updateVitalStatus("tempStatus", "temperature", vitalSigns.temperature)
  updateVitalStatus("o2Status", "oxygenSaturation", vitalSigns.oxygen_saturation)
}

function updateVitalStatus(elementId, type, value) {
  const element = document.getElementById(elementId)
  let status = "Normal"
  let className = "status-badge"

  switch (type) {
    case "heartRate":
      if (value < 60) {
        status = "Low"
        className += " status-warning"
      } else if (value > 100) {
        status = "High"
        className += " status-warning"
      }
      break
    case "bloodPressure":
      if (value.systolic > 140 || value.diastolic > 90) {
        status = "High"
        className += " status-warning"
      } else if (value.systolic < 90 || value.diastolic < 60) {
        status = "Low"
        className += " status-warning"
      }
      break
    case "temperature":
      if (value > 99.5) {
        status = "Fever"
        className += " status-warning"
      } else if (value < 97) {
        status = "Low"
        className += " status-warning"
      }
      break
    case "oxygenSaturation":
      if (value < 95) {
        status = "Low"
        className += " status-warning"
      }
      break
  }

  element.textContent = status
  element.className = className
}

// Symptoms Analysis
function populateSymptoms() {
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

  populateSymptomGrid("commonSymptoms", commonSymptoms)
  populateSymptomGrid("injurySymptoms", injurySymptoms)
}

function populateSymptomGrid(containerId, symptoms) {
  const container = document.getElementById(containerId)
  container.innerHTML = ""

  symptoms.forEach((symptom) => {
    const symptomElement = document.createElement("div")
    symptomElement.className = "symptom-item"
    symptomElement.innerHTML = `
            <div class="symptom-checkbox"></div>
            <span>${symptom}</span>
        `

    symptomElement.addEventListener("click", function () {
      toggleSymptom(symptom, this)
    })

    container.appendChild(symptomElement)
  })
}

function toggleSymptom(symptom, element) {
  if (selectedSymptoms.includes(symptom)) {
    selectedSymptoms = selectedSymptoms.filter((s) => s !== symptom)
    element.classList.remove("selected")
  } else {
    selectedSymptoms.push(symptom)
    element.classList.add("selected")
  }

  // Update analyze button
  const analyzeBtn = document.getElementById("analyzeSymptoms")
  analyzeBtn.disabled = selectedSymptoms.length === 0
  analyzeBtn.textContent =
    selectedSymptoms.length > 0 ? `Analyze Symptoms (${selectedSymptoms.length})` : "Analyze Symptoms"
}

function simulateImageUpload() {
  const uploadArea = document.getElementById("imageUploadArea")
  const uploadBtn = document.getElementById("uploadImageBtn")

  uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...'
  uploadBtn.disabled = true

  setTimeout(() => {
    uploadArea.classList.add("uploaded")
    uploadArea.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <p>Image uploaded successfully</p>
            <div class="uploaded-image">
                <div style="width: 100px; height: 100px; background: #e5e7eb; border-radius: 8px; margin: 10px auto; display: flex; align-items: center; justify-content: center; color: #6b7280;">
                    Image Preview
                </div>
            </div>
            <span class="status-badge">Analysis Complete</span>
        `
  }, 2000)
}

async function analyzeSymptoms() {
  if (selectedSymptoms.length === 0) return

  const analyzeBtn = document.getElementById("analyzeSymptoms")
  const originalText = analyzeBtn.textContent

  analyzeBtn.textContent = "Analyzing Symptoms..."
  analyzeBtn.disabled = true

  try {
    const response = await fetch("/analyze_symptoms", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        symptoms: selectedSymptoms,
        additional_info: document.getElementById("additionalInfo").value,
      }),
    })

    const data = await response.json()

    if (data.success) {
      displayAnalysisResults(data.analysis)
    }
  } catch (error) {
    console.error("Error analyzing symptoms:", error)
    alert("Failed to analyze symptoms. Please try again.")
  } finally {
    analyzeBtn.textContent = originalText
    analyzeBtn.disabled = false
  }
}

function displayAnalysisResults(analysis) {
  const resultsContainer = document.getElementById("analysisResults")

  resultsContainer.innerHTML = `
        <div class="analysis-header">
            <div class="analysis-item">
                <h5>Primary Condition</h5>
                <p>${analysis.primary_condition}</p>
            </div>
            <div class="analysis-item">
                <h5>Confidence</h5>
                <p>${analysis.confidence}%</p>
            </div>
            <div class="analysis-item">
                <h5>Severity</h5>
                <p><span class="status-badge ${analysis.severity === "Mild" ? "" : "status-warning"}">${analysis.severity}</span></p>
            </div>
        </div>
        
        <div class="analysis-section">
            <h5>Vital Signs Analysis</h5>
            <ul>
                ${analysis.vital_signs_analysis.map((item) => `<li>${item}</li>`).join("")}
            </ul>
        </div>
        
        <div class="analysis-section">
            <h5>Recommendations</h5>
            <ul>
                ${analysis.recommendations.map((rec) => `<li>${rec}</li>`).join("")}
            </ul>
        </div>
    `

  resultsContainer.style.display = "block"
}

// Treatment Recommendations
function updateVitalSummary() {
  if (!vitalSigns.heart_rate) return

  document.getElementById("summaryHR").textContent = `${vitalSigns.heart_rate} bpm`
  document.getElementById("summaryTemp").textContent = `${vitalSigns.temperature}°F`
  document.getElementById("summaryBP").textContent =
    `${vitalSigns.blood_pressure.systolic}/${vitalSigns.blood_pressure.diastolic}`
  document.getElementById("summaryO2").textContent = `${vitalSigns.oxygen_saturation}%`
}

async function generateTreatment() {
  const generateBtn = document.getElementById("generateTreatment")
  const originalText = generateBtn.textContent

  generateBtn.textContent = "Generating Treatment Plan..."
  generateBtn.disabled = true

  try {
    const response = await fetch("/generate_treatment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })

    const data = await response.json()

    if (data.success) {
      displayTreatmentPlan(data.treatment_plan)
    }
  } catch (error) {
    console.error("Error generating treatment:", error)
    alert("Failed to generate treatment plan. Please try again.")
  } finally {
    generateBtn.textContent = originalText
    generateBtn.disabled = false
  }
}

function displayTreatmentPlan(plan) {
  const planContainer = document.getElementById("treatmentPlan")

  let medicationsHtml = ""
  plan.medications.forEach((med, index) => {
    medicationsHtml += `
            <div class="medication-card">
                <div class="medication-header">
                    <div class="medication-info">
                        <h5>${med.name}</h5>
                        <p>${med.purpose}</p>
                    </div>
                    <div class="medication-actions">
                        ${med.available ? '<span class="status-badge">Available</span>' : ""}
                        <button class="btn btn-small ${selectedMedications.includes(med.name) ? "btn-primary" : "btn-outline"}" 
                                onclick="toggleMedicationSelection('${med.name}', this)">
                            ${
                              selectedMedications.includes(med.name)
                                ? '<i class="fas fa-check-circle"></i> Selected'
                                : "Select"
                            }
                        </button>
                    </div>
                </div>
                <div class="medication-details">
                    <div><strong>Dosage:</strong> ${med.dosage}</div>
                    <div><strong>Frequency:</strong> ${med.frequency}</div>
                    <div><strong>Duration:</strong> ${med.duration}</div>
                </div>
                ${
                  med.warnings.length > 0
                    ? `
                    <div class="medication-warnings">
                        <h6><i class="fas fa-exclamation-triangle"></i> Warnings</h6>
                        <ul>
                            ${med.warnings.map((warning) => `<li>${warning}</li>`).join("")}
                        </ul>
                    </div>
                `
                    : ""
                }
            </div>
        `
  })

  planContainer.innerHTML = `
        <div class="treatment-category">
            <span class="category-badge">${plan.category}</span>
        </div>
        
        <div class="treatment-section">
            <h4><i class="fas fa-pills"></i> Recommended Medications</h4>
            ${medicationsHtml}
        </div>
        
        <div class="treatment-section">
            <h4><i class="fas fa-leaf"></i> Non-Pharmacological Treatments</h4>
            <div class="treatment-recommendations">
                <ul>
                    ${plan.non_pharmacological
                      .map((item) => `<li><i class="fas fa-check-circle"></i> ${item}</li>`)
                      .join("")}
                </ul>
            </div>
        </div>
        
        <div class="treatment-section">
            <h4><i class="fas fa-clock"></i> Follow-up Instructions</h4>
            <div class="follow-up">
                <ul>
                    ${plan.follow_up.map((item) => `<li><i class="fas fa-info-circle"></i> ${item}</li>`).join("")}
                </ul>
            </div>
        </div>
        
        ${
          selectedMedications.length > 0
            ? `
            <div class="treatment-actions" style="text-align: center; margin-top: 30px;">
                <button class="btn btn-primary btn-large" onclick="switchTab('dispenser')">
                    Proceed to Medication Dispenser
                </button>
                <button class="btn btn-outline btn-large" style="margin-left: 15px;">
                    Save Treatment Plan
                </button>
            </div>
        `
            : ""
        }
    `

  planContainer.style.display = "block"
  document.getElementById("treatmentGenerator").style.display = "none"
}

function toggleMedicationSelection(medicationName, button) {
  if (selectedMedications.includes(medicationName)) {
    selectedMedications = selectedMedications.filter((m) => m !== medicationName)
    button.className = "btn btn-small btn-outline"
    button.innerHTML = "Select"
  } else {
    selectedMedications.push(medicationName)
    button.className = "btn btn-small btn-primary"
    button.innerHTML = '<i class="fas fa-check-circle"></i> Selected'
  }

  // Update treatment plan display if needed
  updateTreatmentActions()
}

function updateTreatmentActions() {
  const actionsContainer = document.querySelector(".treatment-actions")
  if (selectedMedications.length > 0 && !actionsContainer) {
    const planContainer = document.getElementById("treatmentPlan")
    planContainer.innerHTML += `
            <div class="treatment-actions" style="text-align: center; margin-top: 30px;">
                <button class="btn btn-primary btn-large" onclick="switchTab('dispenser')">
                    Proceed to Medication Dispenser
                </button>
                <button class="btn btn-outline btn-large" style="margin-left: 15px;">
                    Save Treatment Plan
                </button>
            </div>
        `
  } else if (selectedMedications.length === 0 && actionsContainer) {
    actionsContainer.remove()
  }
}

// Medication Dispenser
async function loadMedications() {
  try {
    const response = await fetch("/get_medications")
    const data = await response.json()

    if (data.success) {
      displayMedications(data.medications)
    }
  } catch (error) {
    console.error("Error loading medications:", error)
  }
}

function displayMedications(medications) {
  const medicationList = document.getElementById("medicationList")
  medicationList.innerHTML = ""

  Object.entries(medications).forEach(([id, med]) => {
    const medicationElement = document.createElement("div")
    medicationElement.className = "medication-item"
    medicationElement.dataset.medicationId = id

    const isSelected = selectedMedications.includes(id)
    const isAvailable = med.stock > 0

    if (isSelected) medicationElement.classList.add("selected")
    if (!isAvailable) medicationElement.classList.add("out-of-stock")

    medicationElement.innerHTML = `
            <div class="medication-item-info">
                <div class="medication-icon ${med.type}">
                    <i class="fas fa-${med.type === "medication" ? "pills" : "box"}"></i>
                </div>
                <div class="medication-details-inline">
                    <h5>${med.name}</h5>
                    <p>${getDescriptionForMedication(id)}</p>
                    <div class="medication-meta">
                        <span>Stock: ${med.stock}</span>
                        <span>Price: $${med.price}</span>
                    </div>
                </div>
            </div>
            <div class="medication-actions-inline">
                <span class="status-badge ${getStockStatus(med.stock).class}">
                    ${getStockStatus(med.stock).text}
                </span>
                ${isSelected ? '<i class="fas fa-check-circle text-blue"></i>' : ""}
            </div>
        `

    if (isAvailable) {
      medicationElement.addEventListener("click", function () {
        toggleMedicationInDispenser(id, this)
      })
    }

    medicationList.appendChild(medicationElement)
  })
}

function getDescriptionForMedication(id) {
  const descriptions = {
    acetaminophen: "Pain reliever and fever reducer",
    ibuprofen: "Anti-inflammatory pain reliever",
    throat_lozenges: "Soothing throat relief",
    bandages: "Assorted sizes for wound care",
    thermometer: "Accurate temperature measurement",
    hand_sanitizer: "70% alcohol hand sanitizer",
  }
  return descriptions[id] || "Healthcare product"
}

function getStockStatus(stock) {
  if (stock === 0) return { text: "Out of Stock", class: "status-warning" }
  if (stock < 5) return { text: "Low Stock", class: "status-secondary" }
  return { text: "Available", class: "" }
}

function toggleMedicationInDispenser(medicationId, element) {
  const isSelected = selectedMedications.includes(medicationId)

  if (isSelected) {
    selectedMedications = selectedMedications.filter((id) => id !== medicationId)
    element.classList.remove("selected")
  } else {
    selectedMedications.push(medicationId)
    element.classList.add("selected")
  }

  updateDispenserUI()
}

function updateDispenserUI() {
  const dispenseBtn = document.getElementById("dispenseSelected")
  const clearBtn = document.getElementById("clearSelection")
  const selectionSummary = document.getElementById("selectionSummary")

  dispenseBtn.disabled = selectedMedications.length === 0
  dispenseBtn.textContent = `Dispense Selected Items (${selectedMedications.length})`

  if (selectedMedications.length > 0) {
    clearBtn.style.display = "inline-block"
    showSelectionSummary()
  } else {
    clearBtn.style.display = "none"
    selectionSummary.style.display = "none"
  }
}

function showSelectionSummary() {
  const selectionSummary = document.getElementById("selectionSummary")

  // This would normally fetch medication details from the server
  // For now, we'll use placeholder data
  let totalCost = 0
  let itemsHtml = ""

  selectedMedications.forEach((id) => {
    const price = Math.random() * 10 + 5 // Placeholder price
    const name = id.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())
    totalCost += price

    itemsHtml += `
            <div class="selected-item">
                <span>${name}</span>
                <span>$${price.toFixed(2)}</span>
            </div>
        `
  })

  selectionSummary.innerHTML = `
        <h4>Selected Items (${selectedMedications.length})</h4>
        <div class="selected-items">
            ${itemsHtml}
        </div>
        <div class="total-cost">
            <span>Total Cost:</span>
            <span>$${totalCost.toFixed(2)}</span>
        </div>
    `

  selectionSummary.style.display = "block"
}

async function dispenseSelectedMedications() {
  if (selectedMedications.length === 0) return

  const dispensingProgress = document.getElementById("dispensingProgress")
  const progressBar = document.getElementById("dispenseProgress")
  const progressText = document.getElementById("dispenseProgressText")

  dispensingProgress.style.display = "block"

  // Simulate dispensing process
  for (let i = 0; i <= 100; i += 10) {
    progressBar.style.width = `${i}%`
    progressText.textContent = `${i}% Complete`
    await new Promise((resolve) => setTimeout(resolve, 200))
  }

  try {
    const response = await fetch("/dispense_medication", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        medication_ids: selectedMedications,
      }),
    })

    const data = await response.json()

    if (data.success) {
      showDispensedItems(data.dispensed_items, data.total_cost)
      selectedMedications = []
      updateDispenserUI()
      loadMedications() // Refresh medication list
    }
  } catch (error) {
    console.error("Error dispensing medications:", error)
    alert("Failed to dispense medications. Please try again.")
  } finally {
    dispensingProgress.style.display = "none"
  }
}

function showDispensedItems(items, totalCost) {
  const dispensedItems = document.getElementById("dispensedItems")

  let itemsHtml = ""
  items.forEach((item) => {
    itemsHtml += `
            <li>
                <i class="fas fa-check-circle"></i>
                <span>${item.name}</span>
            </li>
        `
  })

  dispensedItems.innerHTML = `
        <h4><i class="fas fa-check-circle"></i> Dispensed Items</h4>
        <ul class="dispensed-list">
            ${itemsHtml}
        </ul>
        <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #22c55e; font-weight: bold; color: #166534;">
            Total Cost: $${totalCost}
        </div>
    `

  dispensedItems.style.display = "block"
}

function clearMedicationSelection() {
  selectedMedications = []
  document.querySelectorAll(".medication-item").forEach((item) => {
    item.classList.remove("selected")
  })
  updateDispenserUI()
}

// User Profile Management
function loadSampleProfile() {
  currentUser = {
    id: "user_001",
    name: "John Doe",
    age: 32,
    email: "john.doe@email.com",
    phone: "(555) 123-4567",
    emergency_contact: "(555) 987-6543",
    allergies: ["Penicillin", "Shellfish"],
    medications: ["Lisinopril 10mg daily"],
    medical_history: ["Hypertension", "Seasonal allergies"],
    last_visit: "2024-01-15",
  }

  displayUserProfile()
}

function createNewProfile() {
  showProfileForm(true)
}

function displayUserProfile() {
  const noProfile = document.getElementById("noProfile")
  const profileForm = document.getElementById("profileForm")

  noProfile.style.display = "none"

  profileForm.innerHTML = `
        <div class="profile-display">
            <div class="profile-section">
                <div style="display: flex; justify-content: between; align-items: center; margin-bottom: 15px;">
                    <h4>Basic Information</h4>
                    <button class="btn btn-outline btn-small" onclick="editProfile()">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </div>
                <div class="profile-grid">
                    <div class="profile-item">
                        <label>Full Name</label>
                        <p>${currentUser.name}</p>
                    </div>
                    <div class="profile-item">
                        <label>Age</label>
                        <p>${currentUser.age} years old</p>
                    </div>
                    <div class="profile-item">
                        <label>Email</label>
                        <p>${currentUser.email}</p>
                    </div>
                    <div class="profile-item">
                        <label>Phone</label>
                        <p>${currentUser.phone}</p>
                    </div>
                </div>
            </div>
            
            <div class="profile-section">
                <h4>Emergency Contact</h4>
                <div class="profile-item">
                    <label>Emergency Contact Number</label>
                    <p>${currentUser.emergency_contact}</p>
                </div>
            </div>
            
            <div class="profile-section">
                <h4>Medical Information</h4>
                <div class="profile-item">
                    <label>Known Allergies</label>
                    <div class="profile-badges">
                        ${
                          currentUser.allergies.length > 0
                            ? currentUser.allergies
                                .map((allergy) => `<span class="profile-badge allergy">${allergy}</span>`)
                                .join("")
                            : '<span style="color: #64748b;">No known allergies</span>'
                        }
                    </div>
                </div>
                <div class="profile-item">
                    <label>Current Medications</label>
                    <div class="profile-badges">
                        ${
                          currentUser.medications.length > 0
                            ? currentUser.medications
                                .map((med) => `<span class="profile-badge medication">${med}</span>`)
                                .join("")
                            : '<span style="color: #64748b;">No current medications</span>'
                        }
                    </div>
                </div>
                <div class="profile-item">
                    <label>Medical History</label>
                    <div class="profile-badges">
                        ${
                          currentUser.medical_history.length > 0
                            ? currentUser.medical_history
                                .map((condition) => `<span class="profile-badge condition">${condition}</span>`)
                                .join("")
                            : '<span style="color: #64748b;">No medical history recorded</span>'
                        }
                    </div>
                </div>
            </div>
            
            <div class="profile-section">
                <h4><i class="fas fa-history"></i> Visit History</h4>
                <div class="visit-history">
                    <div class="visit-history-item">
                        <i class="fas fa-calendar"></i>
                        <span>Last Visit: ${currentUser.last_visit}</span>
                    </div>
                    <p style="color: #64748b; font-size: 0.9rem; margin-top: 10px;">
                        Visit history and treatment records are stored securely and can be accessed by authorized healthcare providers.
                    </p>
                </div>
            </div>
        </div>
    `

  profileForm.style.display = "block"
}

function editProfile() {
  showProfileForm(false)
}

function showProfileForm(isNew) {
  const profileForm = document.getElementById("profileForm")

  const user = isNew
    ? {
        name: "",
        age: "",
        email: "",
        phone: "",
        emergency_contact: "",
        allergies: [],
        medications: [],
        medical_history: [],
      }
    : currentUser

  profileForm.innerHTML = `
        <form id="userProfileForm" class="profile-form">
            <div class="form-section">
                <h4>Basic Information</h4>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="userName">Full Name</label>
                        <input type="text" id="userName" value="${user.name}" required>
                    </div>
                    <div class="form-group">
                        <label for="userAge">Age</label>
                        <input type="number" id="userAge" value="${user.age}" min="1" max="120" required>
                    </div>
                    <div class="form-group">
                        <label for="userEmail">Email</label>
                        <input type="email" id="userEmail" value="${user.email}" required>
                    </div>
                    <div class="form-group">
                        <label for="userPhone">Phone Number</label>
                        <input type="tel" id="userPhone" value="${user.phone}" required>
                    </div>
                </div>
            </div>
            
            <div class="form-section">
                <h4>Emergency Contact</h4>
                <div class="form-group">
                    <label for="emergencyContact">Emergency Contact Number</label>
                    <input type="tel" id="emergencyContact" value="${user.emergency_contact}" required>
                </div>
            </div>
            
            <div class="form-section">
                <h4>Medical Information</h4>
                <div class="form-group">
                    <label for="allergies">Known Allergies (comma-separated)</label>
                    <textarea id="allergies" rows="2" placeholder="Enter allergies separated by commas">${user.allergies ? user.allergies.join(", ") : ""}</textarea>
                </div>
                <div class="form-group">
                    <label for="medications">Current Medications (comma-separated)</label>
                    <textarea id="medications" rows="2" placeholder="Enter current medications separated by commas">${user.medications ? user.medications.join(", ") : ""}</textarea>
                </div>
                <div class="form-group">
                    <label for="medicalHistory">Medical History (comma-separated)</label>
                    <textarea id="medicalHistory" rows="3" placeholder="Enter medical history separated by commas">${user.medical_history ? user.medical_history.join(", ") : ""}</textarea>
                </div>
            </div>
            
            <div class="form-actions" style="display: flex; gap: 15px; margin-top: 30px;">
                <button type="submit" class="btn btn-primary btn-large">
                    <i class="fas fa-save"></i> Save Profile
                </button>
                <button type="button" class="btn btn-outline btn-large" onclick="cancelProfileEdit()">
                    Cancel
                </button>
            </div>
        </form>
    `

  profileForm.style.display = "block"

  // Add form submit handler
  document.getElementById("userProfileForm").addEventListener("submit", saveUserProfile)
}

async function saveUserProfile(event) {
  event.preventDefault()

  const formData = {
    user_id: currentUser ? currentUser.id : null,
    name: document.getElementById("userName").value,
    age: Number.parseInt(document.getElementById("userAge").value),
    email: document.getElementById("userEmail").value,
    phone: document.getElementById("userPhone").value,
    emergency_contact: document.getElementById("emergencyContact").value,
    allergies: document
      .getElementById("allergies")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    medications: document
      .getElementById("medications")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    medical_history: document
      .getElementById("medicalHistory")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  }

  showLoading("Saving profile...")

  try {
    const response = await fetch("/save_user_profile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    })

    const data = await response.json()

    if (data.success) {
      currentUser = data.user_data
      currentUser.id = data.user_id
      displayUserProfile()
    }
  } catch (error) {
    console.error("Error saving profile:", error)
    alert("Failed to save profile. Please try again.")
  } finally {
    hideLoading()
  }
}

function cancelProfileEdit() {
  if (currentUser) {
    displayUserProfile()
  } else {
    document.getElementById("noProfile").style.display = "block"
    document.getElementById("profileForm").style.display = "none"
  }
}

// Voice Interface
function populateVoiceCommands() {
  const commands = [
    "Start health check",
    "Show my vital signs",
    "Analyze symptoms",
    "Dispense medication",
    "Emergency help",
    "Read instructions",
    "Repeat last message",
    "End session",
  ]

  const commandsList = document.getElementById("voiceCommandsList")
  commandsList.innerHTML = ""

  commands.forEach((command) => {
    const commandElement = document.createElement("div")
    commandElement.className = "command-item"
    commandElement.innerHTML = `
            <i class="fas fa-microphone"></i>
            <span>"${command}"</span>
        `

    commandElement.addEventListener("click", () => {
      handleVoiceCommand(command)
    })

    commandsList.appendChild(commandElement)
  })
}

function toggleVoiceListening() {
  const voiceButton = document.getElementById("voiceButton")
  const voiceStatus = document.getElementById("voiceStatus")
  const voiceInstructions = document.getElementById("voiceInstructions")
  const recognizedCommand = document.getElementById("recognizedCommand")

  if (isListening) {
    // Stop listening
    isListening = false
    voiceButton.classList.remove("listening")
    voiceButton.innerHTML = '<i class="fas fa-microphone"></i>'
    voiceStatus.textContent = "Ready"
    voiceInstructions.textContent = "Press to activate voice command"
    recognizedCommand.style.display = "none"
  } else {
    // Start listening
    isListening = true
    voiceButton.classList.add("listening")
    voiceButton.innerHTML = '<i class="fas fa-microphone-slash"></i>'
    voiceStatus.textContent = "Listening..."
    voiceInstructions.textContent = "Speak your command now"

    // Simulate voice recognition
    setTimeout(() => {
      if (isListening) {
        const commands = ["Start health check", "Show my vital signs", "Analyze symptoms", "Dispense medication"]
        const randomCommand = commands[Math.floor(Math.random() * commands.length)]

        document.getElementById("commandText").textContent = `"${randomCommand}"`
        recognizedCommand.style.display = "block"

        handleVoiceCommand(randomCommand)

        // Stop listening
        setTimeout(() => {
          toggleVoiceListening()
        }, 1000)
      }
    }, 3000)
  }
}

async function handleVoiceCommand(command) {
  const timestamp = new Date().toLocaleTimeString()

  // Add user message to conversation
  conversation.push({
    type: "user",
    message: command,
    timestamp: timestamp,
  })

  try {
    const response = await fetch("/voice_command", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ command: command }),
    })

    const data = await response.json()

    if (data.success) {
      // Add system response to conversation
      conversation.push({
        type: "system",
        message: data.response,
        timestamp: data.timestamp,
      })

      if (audioEnabled) {
        speakResponse(data.response)
      }

      // Execute command action
      executeVoiceCommand(command.toLowerCase())
    }
  } catch (error) {
    console.error("Error processing voice command:", error)
    conversation.push({
      type: "system",
      message: "Sorry, I encountered an error processing your command.",
      timestamp: new Date().toLocaleTimeString(),
    })
  }

  updateConversationDisplay()
}

function executeVoiceCommand(command) {
  switch (command) {
    case "start health check":
      if (!currentSession) {
        startSession()
      } else {
        switchTab("monitoring")
      }
      break
    case "show my vital signs":
      switchTab("monitoring")
      break
    case "analyze symptoms":
      switchTab("symptoms")
      break
    case "dispense medication":
      switchTab("dispenser")
      break
    case "end session":
      if (currentSession) {
        endSession()
      }
      break
  }
}

function speakResponse(text) {
  const speakingStatus = document.getElementById("speakingStatus")
  speakingStatus.style.display = "inline-block"

  // Simulate text-to-speech duration
  setTimeout(() => {
    speakingStatus.style.display = "none"
  }, text.length * 50)
}

function toggleAudioFeedback() {
  const toggleBtn = document.getElementById("toggleAudio")
  const audioIcon = document.getElementById("audioIcon")

  audioEnabled = !audioEnabled

  if (audioEnabled) {
    toggleBtn.textContent = "Enabled"
    toggleBtn.className = "btn btn-small"
    audioIcon.className = "fas fa-volume-up"
  } else {
    toggleBtn.textContent = "Disabled"
    toggleBtn.className = "btn btn-small btn-outline"
    audioIcon.className = "fas fa-volume-mute"
  }
}

function updateConversationDisplay() {
  const conversationList = document.getElementById("conversationList")

  if (conversation.length === 0) {
    conversationList.innerHTML = `
            <div class="conversation-empty">
                <i class="fas fa-comments"></i>
                <p>No conversation history yet. Start by using a voice command.</p>
            </div>
        `
    return
  }

  conversationList.innerHTML = ""

  conversation.forEach((message) => {
    const messageElement = document.createElement("div")
    messageElement.className = `conversation-message ${message.type}`

    messageElement.innerHTML = `
            <div class="message-bubble ${message.type}">
                ${message.message}
                <div class="message-time">${message.timestamp}</div>
            </div>
        `

    conversationList.appendChild(messageElement)
  })

  // Scroll to bottom
  conversationList.scrollTop = conversationList.scrollHeight
}

function clearConversationHistory() {
  conversation = []
  updateConversationDisplay()
}

// Utility Functions
function showLoading(message = "Processing...") {
  loadingText.textContent = message
  loadingOverlay.style.display = "flex"
}

function hideLoading() {
  loadingOverlay.style.display = "none"
}

function resetAllDisplays() {
  // Reset vital signs
  document.getElementById("vitalScanArea").style.display = "block"
  document.getElementById("scanningArea").style.display = "none"
  document.getElementById("vitalResults").style.display = "none"

  // Reset symptoms
  selectedSymptoms = []
  document.querySelectorAll(".symptom-item").forEach((item) => {
    item.classList.remove("selected")
  })
  document.getElementById("analyzeSymptoms").disabled = true
  document.getElementById("analysisResults").style.display = "none"
  document.getElementById("additionalInfo").value = ""

  // Reset treatment
  document.getElementById("treatmentGenerator").style.display = "block"
  document.getElementById("treatmentPlan").style.display = "none"

  // Reset dispenser
  selectedMedications = []
  document.getElementById("selectionSummary").style.display = "none"
  document.getElementById("dispensedItems").style.display = "none"
  updateDispenserUI()

  // Reset tabs
  switchTab("monitoring")
}

// Add CSS for status warning class
const style = document.createElement("style")
style.textContent = `
    .status-warning {
        background-color: #fef3c7 !important;
        color: #92400e !important;
        border-color: #f59e0b !important;
    }
    
    .status-secondary {
        background-color: #f1f5f9 !important;
        color: #475569 !important;
        border-color: #cbd5e1 !important;
    }
`
document.head.appendChild(style)
