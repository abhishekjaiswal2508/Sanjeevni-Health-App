import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const phone = searchParams.get("phone")
    if (!phone) return NextResponse.json({ error: "Missing phone" }, { status: 400 })

    const patient = await prisma.patient.findUnique({
      where: { phone },
      include: {
        triageAssessments: { orderBy: { createdAt: "desc" }, take: 1 },
        prescriptions: { orderBy: { createdAt: "desc" }, take: 1 }
      }
    })

    const pharmacies = await prisma.pharmacy.findMany({
      include: { medicines: true }
    })

    if (!patient) {
      // Return a skeleton for new users
      return NextResponse.json({
        patient: { name: "", phone, prescriptions: [], triageAssessments: [] },
        queuePos: 0,
        criticalAhead: 0,
        pharmacies,
        hasPrescription: false,
        isNew: true
      })
    }

    // Calculate queue position if they have a non-synced or recent triage without a prescription
    const allAssessments = await prisma.triageAssessment.findMany({
      orderBy: { createdAt: "asc" },
      where: {
        // Mock condition: any triage that isn't connected to a prescription is "in queue"
        // In real life, we'd have a specific status field
      }
    })
    
    // Sort logic from queue
    const queued = allAssessments.map(acc => {
      const waitHours = (new Date() - new Date(acc.createdAt)) / 3600000
      let bw = 100
      if (acc.baseRiskLevel === 'CRITICAL') bw = 400
      else if (acc.baseRiskLevel === 'HIGH') bw = 300
      else if (acc.baseRiskLevel === 'MODERATE') bw = 200
      return { ...acc, score: bw + (waitHours * 50) }
    }).sort((a,b) => b.score - a.score)

    const latestTriageId = patient.triageAssessments[0]?.id
    const myPosIndex = queued.findIndex(q => q.id === latestTriageId)
    
    let criticalAhead = 0
    if (myPosIndex > 0) {
      const ahead = queued.slice(0, myPosIndex)
      criticalAhead = ahead.filter(a => a.baseRiskLevel === "CRITICAL").length
    }



    return NextResponse.json({
      patient,
      queuePos: myPosIndex + 1, // 0 if not found
      criticalAhead,
      pharmacies,
      hasPrescription: !!patient.prescriptions.length
    })

  } catch (error) {
    return NextResponse.json({ error: "Error" }, { status: 500 })
  }
}
