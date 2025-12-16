import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET(
  request: Request,
  { params }: { params: { date: string } }
) {
  try {
    const date = params.date
    const filePath = path.join(process.cwd(), "backups", "sales", `sales_history_${date}.csv`)

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: "CSV file not found" },
        { status: 404 }
      )
    }

    const fileContent = fs.readFileSync(filePath, "utf-8")
    return new NextResponse(fileContent, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="sales_history_${date}.csv"`,
      },
    })
  } catch (error) {
    console.error("Failed to download CSV:", error)
    return NextResponse.json(
      { error: "Failed to download CSV file" },
      { status: 500 }
    )
  }
} 