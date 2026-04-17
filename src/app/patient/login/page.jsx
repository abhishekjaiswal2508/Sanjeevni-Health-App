"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Activity, KeyRound, Smartphone } from "lucide-react"

export default function PatientLogin() {
  const [phone, setPhone] = useState("")
  const [name, setName] = useState("")
  const [step, setStep] = useState(1)
  const [otp, setOtp] = useState("")
  const [isSending, setIsSending] = useState(false)
  const router = useRouter()

  const handleSendOTP = (e) => {
    e.preventDefault()
    if (phone.length === 10) {
      setIsSending(true)
      // Simulate network request for OTP
      setTimeout(() => {
        setIsSending(false)
        setStep(2)
        // Auto-fill OTP for demonstration purposes
        setOtp("1234")
      }, 1500)
    } else {
      alert("Please enter a valid 10-digit phone number.")
    }
  }

  const handleLogin = (e) => {
    e.preventDefault()
    if (otp === "1234") {
      localStorage.setItem("sanjeevani_patient_phone", phone)
      if (name) localStorage.setItem("sanjeevani_patient_name", name)
      router.push("/patient/dashboard")
    } else {
      alert("Invalid OTP. Try 1234")
    }
  }

  return (
    <div className="min-h-screen bg-[#020817] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] flex flex-col items-center justify-center p-4">
      <div className="flex items-center gap-2 mb-8">
        <Activity className="h-8 w-8 text-blue-500" />
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
          Sanjeevani
        </h1>
      </div>

      <Card className="w-full max-w-sm border-white/10 shadow-2xl">
        <CardHeader>
          <CardTitle>{step === 1 ? "Welcome" : "Verify OTP"}</CardTitle>
          <CardDescription>
            {step === 1 ? "Enter your phone number to access telemedicine services." : `Code sent to +91 ${phone}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">Patient Name (Optional)</label>
                <Input
                  type="text"
                  placeholder="Ramesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">Phone Number*</label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                  <Input
                    type="tel"
                    placeholder="9876543210"
                    required
                    pattern="[0-9]{10}"
                    className="pl-10"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={isSending}>
                {isSending ? "Sending OTP..." : "Get OTP"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-200">4-Digit Security Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
                  <Input
                    type="text"
                    required
                    maxLength={4}
                    className="pl-10 tracking-widest text-lg font-bold"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">
                Verify & Login
              </Button>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep(1)}>
                Change Phone Number
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center border-t border-white/10 pt-4">
          <p className="text-xs text-slate-500">Offline-First Engine Active</p>
        </CardFooter>
      </Card>
    </div>
  )
}
