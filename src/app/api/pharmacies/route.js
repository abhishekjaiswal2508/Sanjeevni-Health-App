import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export async function GET() {
  try {
    const pharmacies = await prisma.pharmacy.findMany({
      include: {
        medicines: true
      }
    })
    return NextResponse.json(pharmacies)
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch pharmacies" }, { status: 500 })
  }
}

export async function PATCH(req) {
  try {
    const { action, medicineId, pharmacyId } = await req.json()
    
    if (action === "toggle") {
      const med = await prisma.medicine.findUnique({ where: { id: medicineId } })
      const updated = await prisma.medicine.update({
        where: { id: medicineId },
        data: { inStock: !med.inStock }
      })
      return NextResponse.json({ success: true, medicine: updated })
    }

    if (action === "stock_all") {
      await prisma.medicine.updateMany({
        where: { pharmacyId },
        data: { inStock: true }
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 })
  }
}
