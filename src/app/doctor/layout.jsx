import Link from "next/link"
import { Users, BarChart3, Settings, ShieldAlert } from "lucide-react"

export default function DoctorLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#020817] flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-slate-950/50 backdrop-blur-xl flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-white/10">
          <ShieldAlert className="h-6 w-6 text-blue-500 mr-2" />
          <span className="font-bold text-lg text-slate-100">Command Center</span>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <Link href="/doctor" className="flex items-center px-4 py-2 text-slate-300 hover:bg-white/5 rounded-md transition-colors">
            <Users className="h-4 w-4 mr-3" /> Queue
          </Link>
          <Link href="/doctor/analytics" className="flex items-center px-4 py-2 text-slate-300 hover:bg-white/5 rounded-md transition-colors">
            <BarChart3 className="h-4 w-4 mr-3" /> Analytics
          </Link>
          <Link href="/doctor/settings" className="flex items-center px-4 py-2 text-slate-300 hover:bg-white/5 rounded-md transition-colors">
            <Settings className="h-4 w-4 mr-3" /> Settings
          </Link>
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="text-xs text-slate-500">Logged in as</div>
          <div className="text-sm font-medium text-slate-300">Dr. Sharma</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.1),rgba(255,255,255,0))]">
        {children}
      </main>
    </div>
  )
}
