"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { X, PhoneCall, Loader2, FileText } from "lucide-react"

export function TelemedicineCallModal({ isOpen, onClose, patientData }) {
  const [isCalling, setIsCalling] = useState(false)
  const [callConnected, setCallConnected] = useState(false)
  const [medicines, setMedicines] = useState("")
  const [notes, setNotes] = useState("")
  const [prescribing, setPrescribing] = useState(false)

  if (!isOpen || !patientData) return null

  const handleSimulateCall = () => {
    setIsCalling(true)
    setTimeout(() => {
      setIsCalling(false)
      setCallConnected(true)
    }, 2000)
  }

  const handlePrescribe = async (e) => {
    e.preventDefault()
    setPrescribing(true)
    try {
      const payload = {
        patientId: patientData.patientId,
        medicines: medicines.split(",").map(m => m.trim()),
        notes
      }
      
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        alert("Prescription saved")
        onClose(true) // trigger refresh
      }
    } catch (err) {
      console.error(err)
    } finally {
      setPrescribing(false)
    }
  }

  const parsedSymptoms = JSON.parse(patientData.symptoms || "{}")

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            Consultation Panel
            <Badge variant={patientData.baseRiskLevel === "CRITICAL" ? "destructive" : "secondary"}>
              {patientData.baseRiskLevel}
            </Badge>
          </h2>
          <button onClick={() => onClose()} className="text-slate-400 hover:text-white transition">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 grid md:grid-cols-2 gap-6">
          {/* Vitals & Call */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Patient Details</h3>
              <p className="text-lg text-white font-medium">{patientData.patient.name}</p>
              <p className="text-sm text-slate-300">Age: {patientData.patient.age} | Phone: {patientData.patient.phone}</p>
              <p className="text-sm text-slate-300">Village: {patientData.patient.village}</p>
            </div>
            
            <div className="bg-white/5 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-slate-400 mb-2">Vitals & Symptoms</h3>
              <p className="text-sm text-slate-200"><span className="text-slate-400">SpO2:</span> {parsedSymptoms.spO2 || "N/A"}</p>
              <p className="text-sm text-slate-200 mt-1"><span className="text-slate-400">Reported:</span> {parsedSymptoms.raw || JSON.stringify(parsedSymptoms)}</p>
            </div>

            <div className="rounded-lg bg-blue-950/30 p-4 border border-blue-900/50 flex flex-col items-center justify-center">
              {!callConnected ? (
                <Button 
                  onClick={handleSimulateCall} 
                  disabled={isCalling}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {isCalling ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting via Low-Bandwidth...</>
                  ) : (
                    <><PhoneCall className="w-4 h-4 mr-2" /> Simulate Audio Call</>
                  )}
                </Button>
              ) : (
                <div className="text-emerald-400 font-medium flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  Call Connected (Low-Bandwidth Mode)
                </div>
              )}
            </div>
          </div>
          
          {/* Image & E-Prescription */}
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Visual Evidence</h3>
              {patientData.imageUrl ? (
                <img src={patientData.imageUrl} alt="Wound" className="w-full h-32 object-cover rounded-md border border-white/10" />
              ) : (
                <div className="w-full h-32 flex items-center justify-center bg-white/5 rounded-md border border-white/10 text-slate-500 text-sm">
                  No image provided
                </div>
              )}
            </div>

            <form onSubmit={handlePrescribe} className="space-y-4 pt-4 border-t border-white/10">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4" /> E-Prescription
              </h3>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Medicines (comma separated)</label>
                <Input 
                  value={medicines}
                  onChange={(e) => setMedicines(e.target.value)}
                  placeholder="e.g. Paracetamol, Amoxicillin" 
                  required 
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Doctor's Notes</label>
                <Input 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Take after meals" 
                />
              </div>
              <Button type="submit" className="w-full" disabled={prescribing}>
                {prescribing ? "Saving..." : "Save Prescription"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
