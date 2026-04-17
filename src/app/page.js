import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Activity, User, Stethoscope, Store } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-[#020817] flex flex-col items-center justify-center p-4 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))]">
      <div className="text-center space-y-6 max-w-2xl mx-auto">
        <div className="flex justify-center mb-4">
          <Activity className="h-16 w-16 text-blue-500" />
        </div>
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 pb-2">
          Sanjeevani
        </h1>
        <p className="text-xl text-slate-300">
          Offline-First Rural Healthcare Triage and Telemedicine Platform
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
          <Link href="/patient/login" className="flex flex-col items-center p-6 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-colors group">
            <User className="h-10 w-10 text-emerald-400 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-lg font-bold text-white mb-2">Zone A & B</h2>
            <p className="text-sm text-slate-400 text-center">Patient App & Triage</p>
          </Link>
          
          <Link href="/doctor" className="flex flex-col items-center p-6 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-colors group">
            <Stethoscope className="h-10 w-10 text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-lg font-bold text-white mb-2">Zone C</h2>
            <p className="text-sm text-slate-400 text-center">Command Center</p>
          </Link>

          <Link href="/pharmacy" className="flex flex-col items-center p-6 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-colors group">
            <Store className="h-10 w-10 text-amber-400 mb-4 group-hover:scale-110 transition-transform" />
            <h2 className="text-lg font-bold text-white mb-2">Zone D</h2>
            <p className="text-sm text-slate-400 text-center">Pharmacy Portal</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
