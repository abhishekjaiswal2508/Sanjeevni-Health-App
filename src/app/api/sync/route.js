import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req) {
  try {
    const { items } = await req.json()
    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 })
    }

    const processed = []

    for (const item of items) {
      // Find or create patient
      let patient = await prisma.patient.findUnique({
        where: { phone: item.phone }
      })

      if (!patient) {
        patient = await prisma.patient.create({
          data: {
            name: "Unknown",
            age: 0,
            phone: item.phone,
            village: "Unknown",
          }
        })
      }

      const triage = await prisma.triageAssessment.create({
        data: {
          patientId: patient.id,
          symptoms: JSON.stringify({ raw: item.symptoms, spO2: item.spO2 }),
          baseRiskLevel: item.riskLevel,
          imageUrl: item.imageUrl || null,
          syncedStatus: true
        }
      })
      processed.push(triage.id)
    }

    return NextResponse.json({ success: true, processed })
  } catch (err) {
    console.error("Sync error:", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
