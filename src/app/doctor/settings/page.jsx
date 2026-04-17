"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function DoctorSettings() {
  const [lang, setLang] = useState("en")
  const [alerts, setAlerts] = useState(true)

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Application preferences and defaults</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="text-sm font-medium text-slate-200 mb-2 block">Language</label>
              <select 
                value={lang} 
                onChange={(e) => setLang(e.target.value)}
                className="w-full bg-slate-900 border border-white/20 text-slate-100 rounded-md px-3 py-2"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium text-slate-200">Critical Alerts</div>
                <div className="text-sm text-slate-400">Play sound on new CRITICAL patient</div>
              </div>
              <button 
                onClick={() => setAlerts(!alerts)}
                className={`w-12 h-6 rounded-full transition-colors ${alerts ? 'bg-blue-600' : 'bg-slate-700'} relative`}
              >
                <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${alerts ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your command center profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-200 block mb-1">Display Name</label>
              <Input type="text" defaultValue="Dr. Sharma" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-200 block mb-1">Department</label>
              <Input type="text" defaultValue="Triage & Telemedicine" disabled className="opacity-70" />
            </div>
            <Button className="w-full">Save Changes</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
