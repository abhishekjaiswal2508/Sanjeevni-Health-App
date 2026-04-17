"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Phone, MessageCircle, AlertTriangle, Loader2 } from "lucide-react"

export default function PatientDashboard() {
  const router = useRouter()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const phone = localStorage.getItem("sanjeevani_patient_phone")
    if (!phone) {
      router.push("/patient/login")
      return
    }

    fetch(`/api/patient-dashboard?phone=${phone}`)
      .then(res => res.json())
      .then(d => {
        setData(d)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [router])

  if (loading) return <div className="min-h-screen bg-[#020817] flex items-center justify-center"><Loader2 className="animate-spin text-blue-500 h-8 w-8" /></div>
  
  if (!data?.patient) {
    return (
      <div className="min-h-screen bg-[#020817] text-white p-8 text-center flex items-center justify-center">
        <div>
          <h2 className="text-xl mb-4">You are not logged in.</h2>
          <Button onClick={() => router.push("/patient/login")}>Go to Login</Button>
        </div>
      </div>
    )
  }

  const prescription = data.patient.prescriptions?.[0]
  const hasPresc = data.hasPrescription
  let prescribedMeds = []
  if (prescription) {
    try {
      prescribedMeds = JSON.parse(prescription.medicines)
    } catch {}
  }
  
  const patientName = data.patient.name || localStorage.getItem("sanjeevani_patient_name") || "Patient"

  return (
    <div className="min-h-screen bg-[#020817] p-6 lg:p-12 text-slate-200 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">Hello, {patientName}</h1>
          <Button onClick={() => router.push("/patient/triage")} variant="outline" className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10">
            + New Triage Assessment
          </Button>
        </div>
        
        {data.isNew && (
          <div className="border border-white/10 bg-white/5 rounded-xl p-8 text-center">
            <h3 className="text-xl text-white mb-2">Welcome to Sanjeevani</h3>
            <p className="text-slate-400 mb-6">It looks like you don't have any medical history yet. Start by filling out a new triage assessment so a doctor can evaluate you.</p>
            <Button onClick={() => router.push("/patient/triage")} className="bg-blue-600 hover:bg-blue-700">Start First Assessment</Button>
          </div>
        )}

        {/* Queue Transparency Banner */}
        {!hasPresc && !data.isNew && data.queuePos > 0 && (
          <div className="bg-blue-900/30 border border-blue-500/50 rounded-xl p-4 flex items-start gap-4">
            <div className="bg-blue-500/20 p-2 rounded-full mt-1">
              <AlertTriangle className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">Anti-Starvation Queue Status</h3>
              <p className="text-slate-300">You are <span className="font-bold text-white">#{data.queuePos}</span> in the queue.</p>
              {data.criticalAhead > 0 && (
                <p className="text-sm text-red-400 mt-1">There are {data.criticalAhead} Critical emergencies ahead of you. We are treating them first.</p>
              )}
            </div>
          </div>
        )}

        {hasPresc && prescription && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white mt-8 mb-4">Your E-Prescription</h2>
            <Card>
              <CardContent className="p-6">
                <p className="text-sm text-slate-400 mb-2">Prescribed on: {new Date(prescription.createdAt).toLocaleDateString()}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {prescribedMeds.map((m, i) => (
                    <Badge key={i} variant="outline" className="text-sm bg-white/5">{m}</Badge>
                  ))}
                </div>
                {prescription.notes && (
                  <p className="text-slate-300 text-sm bg-white/5 p-3 rounded-md border border-white/10">
                    <span className="text-slate-500 block mb-1">Doctor's Notes:</span>
                    {prescription.notes}
                  </p>
                )}
              </CardContent>
            </Card>

            <h2 className="text-xl font-bold text-white mt-8 mb-4">Hybrid Pharmacy Locator</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.pharmacies.map(pharmacy => {
                const partnerClass = pharmacy.isPartner ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 bg-white/5"
                return (
                  <Card key={pharmacy.id} className={partnerClass}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{pharmacy.name}</CardTitle>
                        {pharmacy.isPartner && <Badge className="bg-emerald-500 text-white">Partner</Badge>}
                      </div>
                      <p className="text-xs text-slate-400">{pharmacy.distanceKm} km away</p>
                    </CardHeader>
                    <CardContent>
                      {pharmacy.isPartner ? (
                        <div className="space-y-2 mt-2">
                          <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Live Stock</p>
                          {prescribedMeds.map(m => {
                            const stockItem = pharmacy.medicines.find(med => med.name.toLowerCase() === m.toLowerCase())
                            const inStock = stockItem?.inStock
                            return (
                              <div key={m} className="flex justify-between text-sm items-center">
                                <span>{m}</span>
                                <Badge variant={inStock ? "default" : "destructive"} className={inStock ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" : "bg-red-500/20 text-red-500 hover:bg-red-500/30"}>
                                  {inStock ? "IN STOCK" : "OUT OF STOCK"}
                                </Badge>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="space-y-3 mt-4">
                          <p className="text-xs text-slate-400 mb-2">Live stock not available. Contact shop directly:</p>
                          <a href={`tel:${pharmacy.phone}`} className="flex items-center justify-center w-full bg-slate-800 hover:bg-slate-700 text-white py-2 rounded-md text-sm transition font-medium">
                            <Phone className="w-4 h-4 mr-2" /> Call Shop
                          </a>
                          <a href={`https://wa.me/${pharmacy.phone?.replace('+', '')}`} className="flex items-center justify-center w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-md text-sm transition font-medium">
                            <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}
        
        {!hasPresc && !data.isNew && data.queuePos === 0 && (
          <div className="text-center p-8 mt-12 bg-white/5 rounded-xl border border-white/10">
            <h3 className="text-xl text-slate-300">You do not have any active queue placements.</h3>
            <p className="text-slate-500 mt-2">Start a new triage assessment if you require consultation.</p>
          </div>
        )}
      </div>
    </div>
  )
}
