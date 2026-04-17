"use client"

import { useEffect, useState } from "react"
import { TelemedicineCallModal } from "@/components/TelemedicineCallModal"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Activity, Clock } from "lucide-react"

export default function DoctorQueue() {
  const [queue, setQueue] = useState([])
  const [activeTab, setActiveTab] = useState("CRITICAL_HIGH")
  const [selectedPatient, setSelectedPatient] = useState(null)
  
  const fetchQueue = async () => {
    try {
      const res = await fetch("/api/patients")
      const data = await res.json()
      // Filter out patients who already have a prescription or just show all for demo
      setQueue(data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchQueue()
    const interval = setInterval(fetchQueue, 30000)
    return () => clearInterval(interval)
  }, [])

  const filteredQueue = queue.filter(p => {
    if (activeTab === "CRITICAL_HIGH") {
      return p.baseRiskLevel === "CRITICAL" || p.baseRiskLevel === "HIGH"
    } else {
      return p.baseRiskLevel === "MODERATE" || p.baseRiskLevel === "LOW"
    }
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Anti-Starvation Queue</h1>
      
      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => setActiveTab("CRITICAL_HIGH")}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${activeTab === "CRITICAL_HIGH" ? "bg-red-500 text-white" : "bg-white/5 text-slate-400 hover:text-white"}`}
        >
          Doctor Queue (High/Critical)
        </button>
        <button 
          onClick={() => setActiveTab("LOW_MOD")}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${activeTab === "LOW_MOD" ? "bg-blue-500 text-white" : "bg-white/5 text-slate-400 hover:text-white"}`}
        >
          Nurse Fast-Track (Low/Mod)
        </button>
      </div>

      <div className="space-y-4">
        {filteredQueue.length === 0 ? (
          <div className="text-center p-12 bg-white/5 rounded-xl border border-white/10">
            <p className="text-slate-400">Queue is empty</p>
          </div>
        ) : (
          filteredQueue.map((item, idx) => (
            <Card 
              key={item.id} 
              className="cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => setSelectedPatient(item)}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 flex items-center justify-center rounded-full bg-slate-800 text-slate-300 font-bold border border-white/10">
                    #{idx + 1}
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-slate-100">{item.patient.name}</h3>
                    <p className="text-sm text-slate-400">Score: {item.score.toFixed(0)} | Age: {item.patient.age}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right hidden md:block">
                    <p className="text-xs text-slate-500 flex items-center gap-1 justify-end"><Clock className="h-3 w-3" /> Waiting</p>
                    <p className="text-sm text-slate-300">{item.waitHours} hrs</p>
                  </div>
                  <Badge variant={item.baseRiskLevel === "CRITICAL" ? "destructive" : item.baseRiskLevel === "HIGH" ? "destructive" : "default"}>
                    {item.baseRiskLevel}
                  </Badge>
                  <Activity className="h-5 w-5 text-slate-500" />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {selectedPatient && (
        <TelemedicineCallModal
          isOpen={!!selectedPatient}
          onClose={(shouldRefresh) => {
            setSelectedPatient(null)
            if (shouldRefresh) fetchQueue()
          }}
          patientData={selectedPatient}
        />
      )}
    </div>
  )
}
