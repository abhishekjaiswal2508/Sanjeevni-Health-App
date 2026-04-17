import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

const RISK_WEIGHTS = {
  CRITICAL: 400,
  HIGH: 300,
  MODERATE: 200,
  LOW: 100,
}

export async function GET() {
  try {
    const assessments = await prisma.triageAssessment.findMany({
      include: {
        patient: true
      },
      orderBy: {
        createdAt: "asc"
      }
    })

    const now = new Date()
    const scoredPatients = assessments.map(assessment => {
      const baseWeight = RISK_WEIGHTS[assessment.baseRiskLevel] || 100
      
      const waitTimeMs = now - new Date(assessment.createdAt)
      const waitHours = waitTimeMs / (1000 * 60 * 60)
      const timeWeight = waitHours * 50
      
      const totalScore = baseWeight + timeWeight

      return {
        ...assessment,
        score: totalScore,
        waitHours: waitHours.toFixed(1)
      }
    }).sort((a, b) => b.score - a.score) // descending

    return NextResponse.json(scoredPatients)
  } catch (error) {
    console.error("Queue API Error", error)
    return NextResponse.json({ error: "Failed to fetch queue" }, { status: 500 })
  }
}
