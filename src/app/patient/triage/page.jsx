"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import QRCode from "react-qr-code"
import { openDB } from "idb"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, UploadCloud, WifiOff, Activity, ArrowLeft } from "lucide-react"

async function initDB() {
  return openDB("SanjeevaniDB", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("triage")) {
        db.createObjectStore("triage", { keyPath: "id", autoIncrement: true })
      }
    },
  })
}

// Algorithmic Decision Tree
const triageQuestions = {
  initial: {
    question: "What is your primary symptom or reason for visit?",
    options: ["Fever", "Chest Pain", "Breathing Difficulty", "Bleeding / Injury", "Abdominal Pain", "Other"]
  },
  followups: {
    "Fever": [
      { id: "f1", text: "Is your temperature above 103°F (39.4°C)?", type: "yesno" },
      { id: "f2", text: "Are you experiencing a stiff neck or severe confusion?", type: "yesno" }
    ],
    "Chest Pain": [
      { id: "c1", text: "Does the pain radiate to your arm, neck, or jaw?", type: "yesno" },
      { id: "c2", text: "Are you also experiencing cold sweats or severe shortness of breath?", type: "yesno" }
    ],
    "Breathing Difficulty": [
      { id: "b1", text: "Are you unable to speak in full sentences?", type: "yesno" },
      { id: "b2", text: "Are your lips or face turning blue?", type: "yesno" }
    ],
    "Bleeding / Injury": [
      { id: "bl1", text: "Is the bleeding severe and unable to be stopped with pressure?", type: "yesno" },
      { id: "bl2", text: "Did you suffer a head injury resulting in loss of consciousness?", type: "yesno" }
    ],
    "Abdominal Pain": [
      { id: "a1", text: "Is the pain sudden, sharp and extremely severe?", type: "yesno" },
      { id: "a2", text: "Are you vomiting blood or having black, tarry stools?", type: "yesno" }
    ]
  }
}

export default function PatientTriage() {
  const router = useRouter()
  // step 1: Vitals, step 2: Questionnaire, step 3: Additional Info/Image, step 4: Success
  const [step, setStep] = useState(1)
  
  // Form State
  const [phone, setPhone] = useState("")
  const [spO2, setSpO2] = useState("")
  
  // Questionnaire State
  const [primarySymptom, setPrimarySymptom] = useState(null)
  const [followupAnswers, setFollowupAnswers] = useState({})
  const [currentFollowupIndex, setCurrentFollowupIndex] = useState(0)
  
  // Additional Info
  const [additionalDetails, setAdditionalDetails] = useState("")
  const [imageBase64, setImageBase64] = useState("")
  
  // Meta State
  const [isOffline, setIsOffline] = useState(false)
  const [qrPayload, setQrPayload] = useState("")
  const canvasRef = useRef(null)

  useEffect(() => {
    const savedPhone = localStorage.getItem("sanjeevani_patient_phone")
    if (savedPhone) {
      setPhone(savedPhone)
    } else {
      router.push("/patient/login")
    }

    setIsOffline(!navigator.onLine)
    window.addEventListener("offline", () => setIsOffline(true))
    window.addEventListener("online", () => {
      setIsOffline(false)
      syncData()
    })
    
    return () => {
      window.removeEventListener("offline", () => setIsOffline(true))
      window.removeEventListener("online", () => setIsOffline(false))
    }
  }, [router])

  const calculateFinalRisk = () => {
    let risk = "LOW"
    
    // SpO2 rules
    if (spO2 && parseInt(spO2) < 90) return "CRITICAL"
    if (spO2 && parseInt(spO2) < 94) return "HIGH"
    
    // Questionnaire rules
    if (primarySymptom === "Chest Pain") {
      if (followupAnswers['c1'] === 'yes' || followupAnswers['c2'] === 'yes') return "CRITICAL"
      return "HIGH"
    }
    if (primarySymptom === "Breathing Difficulty") {
      if (followupAnswers['b1'] === 'yes' || followupAnswers['b2'] === 'yes') return "CRITICAL"
      return "HIGH"
    }
    if (primarySymptom === "Fever") {
      if (followupAnswers['f2'] === 'yes') return "CRITICAL"
      if (followupAnswers['f1'] === 'yes') return "HIGH"
      return "MODERATE"
    }
    if (primarySymptom === "Bleeding / Injury") {
      if (followupAnswers['bl1'] === 'yes' || followupAnswers['bl2'] === 'yes') return "CRITICAL"
      return "MODERATE"
    }
    if (primarySymptom === "Abdominal Pain") {
      if (followupAnswers['a2'] === 'yes') return "CRITICAL"
      if (followupAnswers['a1'] === 'yes') return "HIGH"
      return "MODERATE"
    }
    
    return risk
  }

  const handlePrimarySymptomSelect = (symptom) => {
    setPrimarySymptom(symptom)
    setFollowupAnswers({})
    setCurrentFollowupIndex(0)
    
    if (symptom === "Other" || !triageQuestions.followups[symptom]) {
      setStep(3) // Skip followups if "Other"
    }
  }

  const handleFollowupAnswer = (answer) => {
    const questions = triageQuestions.followups[primarySymptom]
    const currentQ = questions[currentFollowupIndex]
    
    setFollowupAnswers(prev => ({ ...prev, [currentQ.id]: answer }))
    
    if (currentFollowupIndex < questions.length - 1) {
      setCurrentFollowupIndex(prev => prev + 1)
    } else {
      setStep(3) // Move to additional info / image step
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext("2d")
        
        const MAX_WIDTH = 400
        const scaleSize = MAX_WIDTH / img.width
        canvas.width = MAX_WIDTH
        canvas.height = img.height * scaleSize
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        const base64 = canvas.toDataURL("image/jpeg", 0.4)
        setImageBase64(base64)
      }
      img.src = event.target.result
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const riskLevel = calculateFinalRisk()
    
    // Construct human-readable symptoms payload
    const structuredSymptoms = {
      primary: primarySymptom,
      followups: followupAnswers,
      additionalNotes: additionalDetails,
      spO2: spO2
    }

    const payload = {
      phone,
      spO2,
      symptoms: JSON.stringify(structuredSymptoms),
      riskLevel,
      imageUrl: imageBase64,
      createdAt: new Date().toISOString(),
      syncedStatus: false
    }

    try {
      const db = await initDB()
      await db.add("triage", payload)
      
      const qrData = JSON.stringify({
        p: payload.phone,
        r: riskLevel,
        s: primarySymptom
      })
      setQrPayload(qrData)
      setStep(4)

      if (navigator.onLine) {
        syncData()
      }
    } catch (err) {
      console.error("Error saving to IDB", err)
    }
  }

  const syncData = async () => {
    try {
      const db = await initDB()
      const tx = db.transaction("triage", "readwrite")
      const store = tx.objectStore("triage")
      const unsynced = await store.getAll()

      if (unsynced.length > 0) {
        const response = await fetch("/api/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: unsynced })
        })

        if (response.ok) {
          await store.clear()
          console.log("Synced successfully")
        }
      }
    } catch (error) {
      console.error("Background sync failed", error)
    }
  }

  return (
    <div className="min-h-screen bg-[#020817] p-4 flex flex-col items-center justify-center">
      {isOffline && (
        <Badge variant="destructive" className="absolute top-4 right-4 flex items-center gap-1 shadow-lg shadow-red-500/20">
          <WifiOff className="h-3 w-3" /> Offline Engine Active
        </Badge>
      )}

      <Card className="w-full max-w-lg border-white/10 shadow-2xl backdrop-blur-xl bg-slate-900/50">
        
        {/* STEP 1: VITALS */}
        {step === 1 && (
          <>
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2"><Activity className="h-5 w-5 text-blue-500"/> Patient Vitals</CardTitle>
              <CardDescription>Step 1 of 3: Provide basic diagnostic data.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">Phone Number*</label>
                  <Input readOnly value={phone} className="opacity-70 cursor-not-allowed bg-black/20" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">Current SpO2 Percentage (Optional)</label>
                  <Input
                    type="number"
                    placeholder="e.g. 98"
                    min="50" max="100"
                    value={spO2}
                    onChange={(e) => setSpO2(e.target.value)}
                    className="text-lg bg-black/20 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-500">Attach an oximeter if available.</p>
                </div>
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Begin Algorithmic Triage <ChevronRight className="h-4 w-4 ml-1" /></Button>
              </form>
            </CardContent>
          </>
        )}

        {/* STEP 2: ALGORITHMIC QUESTIONNAIRE */}
        {step === 2 && (
          <>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">Interactive Triage</CardTitle>
                <Badge variant="outline" className="text-blue-400 border-blue-400/30">Step 2 of 3</Badge>
              </div>
              <CardDescription>Our system will automatically classify emergency risk.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!primarySymptom ? (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <h3 className="text-lg font-medium text-slate-200 mb-4">{triageQuestions.initial.question}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {triageQuestions.initial.options.map((opt) => (
                      <button 
                        key={opt}
                        onClick={() => handlePrimarySymptomSelect(opt)}
                        className="p-4 rounded-xl border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 text-slate-300 hover:text-white transition-all text-left font-medium shadow-sm"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                  <button 
                    onClick={() => { setPrimarySymptom(null); setFollowupAnswers({}); }}
                    className="text-sm text-slate-400 flex items-center hover:text-white transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1"/> Change Primary Symptom
                  </button>
                  
                  <div className="bg-blue-950/20 border border-blue-900/40 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-slate-200 mb-6">
                      {triageQuestions.followups[primarySymptom]?.[currentFollowupIndex].text}
                    </h3>
                    
                    <div className="flex flex-col gap-3">
                      <Button onClick={() => handleFollowupAnswer('yes')} className="w-full bg-white/5 hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-300 text-slate-200 border border-white/10 h-12 text-lg">
                        Yes
                      </Button>
                      <Button onClick={() => handleFollowupAnswer('no')} className="w-full bg-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/50 hover:text-emerald-300 text-slate-200 border border-white/10 h-12 text-lg">
                        No
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex justify-center gap-1">
                    {triageQuestions.followups[primarySymptom] && triageQuestions.followups[primarySymptom].map((_, idx) => (
                      <div key={idx} className={`h-1.5 w-8 rounded-full ${idx === currentFollowupIndex ? 'bg-blue-500' : idx < currentFollowupIndex ? 'bg-emerald-500' : 'bg-slate-700'}`} />
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </>
        )}

        {/* STEP 3: ADDITIONAL INFO & EVIDENCE */}
        {step === 3 && (
          <>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Additional Context</CardTitle>
                <Badge variant="outline" className="text-emerald-400 border-emerald-400/30">Step 3 of 3</Badge>
              </div>
              <CardDescription>Provide any additional clinical details or visual evidence.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">Additional Details / History</label>
                  <textarea
                    rows={3}
                    placeholder="E.g. Has a history of asthma, and took an inhaler 2 hours ago but no relief..."
                    value={additionalDetails}
                    onChange={(e) => setAdditionalDetails(e.target.value)}
                    className="w-full rounded-md border border-white/20 bg-black/20 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-200">Visual Evidence (Optional)</label>
                  <div className="border-2 border-dashed border-white/20 hover:border-blue-500/50 transition-colors rounded-xl p-6 flex flex-col items-center justify-center text-center bg-white/5 cursor-pointer relative overflow-hidden group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <UploadCloud className="h-8 w-8 text-slate-500 group-hover:text-blue-400 mb-2 transition-colors" />
                    <p className="text-sm text-slate-300 font-medium z-0">Tap to capture or upload</p>
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                  {imageBase64 && (
                    <div className="mt-4 relative rounded-xl border border-white/10 overflow-hidden">
                      <img src={imageBase64} alt="Preview" className="w-full h-40 object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                        <span className="text-xs text-white bg-black/50 px-2 py-1 rounded backdrop-blur max-w-[200px] truncate file">Image Attached</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" className="w-1/3 hover:bg-slate-800" onClick={() => setStep(2)}>Back</Button>
                  <Button type="submit" className="w-2/3 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/20">Finalize & Submit</Button>
                </div>
              </form>
            </CardContent>
          </>
        )}

        {/* STEP 4: SUCCESS / QR OFFLINE HANDOFF */}
        {step === 4 && (
          <div className="text-center p-8 space-y-6">
            <div className="flex justify-center">
              <div className="h-20 w-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] border border-emerald-500/30">
                <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-bold font-white">Assessment Saved</h3>
              <p className="text-sm text-slate-400">
                {isOffline ? "Your data has been secured offline and will sync securely when connected to a network." : "Synced cleanly to the Command Center."}
              </p>
            </div>
            
            <div className="bg-white p-4 rounded-xl inline-block shadow-[0_10px_40px_rgba(0,0,0,0.5)] mx-auto ring-4 ring-white/10">
              {qrPayload && <QRCode value={qrPayload} size={150} level="H" />}
            </div>
            
            <Badge variant="outline" className="opacity-80 text-xs">Scan if Network Fails completely</Badge>

            <div className="pt-4 border-t border-white/10">
              <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white border-0" onClick={() => router.push("/patient/dashboard")}>
                Return to Dashboard
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
