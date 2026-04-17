"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Activity, Users, AlertTriangle, TrendingUp } from "lucide-react"

export default function DoctorAnalytics() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Hospital Analytics</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Total Patients</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white flex items-center justify-between">
              1,248 <Users className="h-6 w-6 text-blue-500" />
            </div>
            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1"><TrendingUp className="h-3 w-3" /> +12% from last month</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Critical Cases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white flex items-center justify-between">
              42 <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Avg Wait Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white flex items-center justify-between">
              1.2h <Activity className="h-6 w-6 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-400">Telemedicine Calls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white flex items-center justify-between">
              384 <Users className="h-6 w-6 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-80">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Patient severity metrics</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {/* Mocked Pie Chart replacement */}
            <div className="relative w-48 h-48 rounded-full border-8 border-slate-800 flex items-center justify-center">
               <div className="absolute inset-0 rounded-full border-8 border-red-500 border-t-transparent border-l-transparent transform rotate-45"></div>
               <div className="absolute inset-0 rounded-full border-8 border-blue-500 border-b-transparent border-r-transparent"></div>
               <div className="text-center">
                 <span className="block text-2xl font-bold text-white">100%</span>
                 <span className="text-xs text-slate-400">Total Data</span>
               </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="h-80">
          <CardHeader>
            <CardTitle>Top Symptoms</CardTitle>
            <CardDescription>Most reported issues in region</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1 text-slate-200"><span>Fever</span> <span>45%</span></div>
              <div className="w-full bg-slate-800 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full w-[45%]"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1 text-slate-200"><span>Cough</span> <span>30%</span></div>
              <div className="w-full bg-slate-800 rounded-full h-2"><div className="bg-amber-500 h-2 rounded-full w-[30%]"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1 text-slate-200"><span>Chest Pain</span> <span>15%</span></div>
              <div className="w-full bg-slate-800 rounded-full h-2"><div className="bg-red-500 h-2 rounded-full w-[15%]"></div></div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1 text-slate-200"><span>Wounds</span> <span>10%</span></div>
              <div className="w-full bg-slate-800 rounded-full h-2"><div className="bg-emerald-500 h-2 rounded-full w-[10%]"></div></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
