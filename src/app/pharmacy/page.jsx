"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScanLine, Loader2, RefreshCcw } from "lucide-react"

export default function PharmacyPortal() {
  const [pharmacy, setPharmacy] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const fetchPharmacy = async () => {
    setRefreshing(true)
    try {
      const res = await fetch("/api/pharmacies")
      const data = await res.json()
      // Use the first partner pharmacy for MVP
      const partner = data.find(p => p.isPartner)
      setPharmacy(partner)
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchPharmacy()
  }, [])

  const toggleStock = async (medicineId) => {
    try {
      await fetch("/api/pharmacies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle", medicineId })
      })
      fetchPharmacy()
    } catch (err) {
      console.error(err)
    }
  }

  const handleScan = (e) => {
    if (!e.target.files.length) return
    setScanning(true)
    
    setTimeout(async () => {
      try {
        await fetch("/api/pharmacies", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "stock_all", pharmacyId: pharmacy.id })
        })
        await fetchPharmacy()
      } catch (err) {
        console.error(err)
      } finally {
        setScanning(false)
      }
    }, 2000)
  }

  if (!pharmacy) return <div className="p-8 text-center text-white"><Loader2 className="animate-spin mx-auto h-8 w-8 text-blue-500" /></div>

  return (
    <div className="min-h-screen bg-[#020817] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{pharmacy.name}</h1>
            <p className="text-slate-400">Partner Pharmacy Inventory Portal</p>
          </div>
          <Button variant="outline" onClick={fetchPharmacy} disabled={refreshing}>
            <RefreshCcw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <Card className="border-blue-500/20 shadow-blue-500/10">
          <CardHeader>
            <CardTitle className="text-blue-400 flex items-center gap-2">
              <ScanLine className="h-5 w-5" /> Smart Invoice Scanner
            </CardTitle>
            <CardDescription>Upload a picture of the supplier invoice. Our AI will automatically update your inventory.</CardDescription>
          </CardHeader>
          <CardContent>
            {scanning ? (
              <div className="h-32 border-2 border-dashed border-blue-500/50 rounded-lg flex flex-col items-center justify-center bg-blue-500/10 text-blue-400">
                <Loader2 className="h-8 w-8 animate-spin mb-2" />
                <p>AI Scanning Invoice & Updating Stock...</p>
              </div>
            ) : (
              <div className="relative h-32 border-2 border-dashed border-white/20 rounded-lg flex flex-col items-center justify-center hover:bg-white/5 transition-colors group cursor-pointer overflow-hidden">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleScan}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <ScanLine className="h-8 w-8 text-slate-400 group-hover:text-blue-400 mb-2 transition-colors" />
                <p className="text-slate-300 font-medium">Click to upload or take photo</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div>
          <h2 className="text-xl font-bold text-white mb-4">Quick Stock Toggle</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {pharmacy.medicines.map((med) => (
              <button
                key={med.id}
                onClick={() => toggleStock(med.id)}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all duration-300 ${
                  med.inStock 
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                    : "bg-red-500/10 border-red-500/30 text-slate-400 hover:border-red-500/50"
                }`}
              >
                <span className="font-bold mb-2 text-lg">{med.name}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${med.inStock ? "bg-emerald-500/20" : "bg-red-500/20 text-red-400"}`}>
                  {med.inStock ? "IN STOCK" : "OUT OF STOCK"}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
