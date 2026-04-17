import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function POST(req) {
  try {
    const { patientId, medicines, notes } = await req.json()
    
    if (!patientId || !medicines) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const prescription = await prisma.prescription.create({
      data: {
        patientId,
        medicines: JSON.stringify(medicines),
        notes: notes || null
      }
    })

    return NextResponse.json({ success: true, prescription })
  } catch (err) {
    console.error("Prescription API Error", err)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
