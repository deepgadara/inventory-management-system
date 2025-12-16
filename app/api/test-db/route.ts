import { NextResponse } from "next/server"
import { executeQuery } from "@/lib/db"

export async function GET() {
  try {
    // Try to execute a simple query
    const result = await executeQuery("SELECT 1")
    return NextResponse.json({ 
      success: true, 
      message: "Database connection successful",
      result 
    })
  } catch (error) {
    console.error("Database connection error:", error)
    return NextResponse.json({ 
      success: false, 
      message: "Database connection failed",
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
} 