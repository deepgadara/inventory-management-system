import { NextResponse } from "next/server"
import { storeDailySalesCSV } from "@/app/actions/sales-actions"

export async function GET(request: Request) {
  try {
    // Verify the request is from a cron job (you should add proper authentication)
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const result = await storeDailySalesCSV()
    
    if (result.success) {
      return NextResponse.json({ message: result.message })
    } else {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }
  } catch (error) {
    console.error("Failed to store sales CSV:", error)
    return NextResponse.json(
      { error: "Failed to store sales CSV file" },
      { status: 500 }
    )
  }
} 