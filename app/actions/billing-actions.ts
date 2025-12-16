"use server"

import { executeQuery, executeQueryDirect } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { OkPacket, RowDataPacket } from "mysql2"

export type BillItem = {
  id: number
  name: string
  quantity: number
  price: number
  total: number
  wholesalerId: number
  wholesalerName?: string
}

export type Bill = {
  id?: number
  items: BillItem[]
  total: number
  amountReceived?: number
  change?: number
  date?: string
}

interface StockRow extends RowDataPacket {
  stock: number
}

// Save bill to database
export async function saveBill(bill: Bill): Promise<{ success: boolean; billId?: number; error?: string }> {
  try {
    console.log("Starting bill save operation:", { billTotal: bill.total, itemCount: bill.items.length })

    // Validate bill data
    if (!bill.items || bill.items.length === 0) {
      console.log("Validation failed: No items in bill")
      return { success: false, error: "No items in bill" }
    }

    if (!bill.total || bill.total <= 0) {
      console.log("Validation failed: Invalid bill total", { total: bill.total })
      return { success: false, error: "Invalid bill total" }
    }

    if (!bill.amountReceived || bill.amountReceived < bill.total) {
      console.log("Validation failed: Invalid amount received", { received: bill.amountReceived, total: bill.total })
      return { success: false, error: "Invalid amount received" }
    }

    // Start a transaction
    console.log("Starting transaction")
    await executeQueryDirect<OkPacket>("START TRANSACTION")

    try {
      // Insert bill record
      console.log("Inserting bill record", { total: bill.total, amountReceived: bill.amountReceived })
      const billResult = await executeQuery<OkPacket>(
        "INSERT INTO bills (total, amount_received, change_amount, date) VALUES (?, ?, ?, NOW())",
        [bill.total, bill.amountReceived, bill.change || 0]
      )

      const billId = billResult.insertId
      console.log("Bill record inserted", { billId })

      // Insert bill items and update inventory
      for (const item of bill.items) {
        console.log("Processing item", { itemId: item.id, name: item.name, quantity: item.quantity })
        
        // Check stock availability
        const stockResult = await executeQuery<StockRow[]>(
          "SELECT stock FROM inventory_items WHERE id = ? FOR UPDATE",
          [item.id]
        )

        if (stockResult.length === 0) {
          throw new Error(`Item ${item.id} not found`)
        }

        const currentStock = stockResult[0].stock
        console.log("Current stock", { itemId: item.id, stock: currentStock, requested: item.quantity })
        
        if (currentStock < item.quantity) {
          throw new Error(`Not enough stock for item ${item.name}`)
        }

        // Insert bill item
        console.log("Inserting bill item")
        await executeQuery<OkPacket>(
          "INSERT INTO bill_items (bill_id, item_id, quantity, price, total) VALUES (?, ?, ?, ?, ?)",
          [billId, item.id, item.quantity, item.price, item.total]
        )

        // Update inventory stock
        console.log("Updating inventory stock")
        await executeQuery<OkPacket>(
          "UPDATE inventory_items SET stock = stock - ? WHERE id = ?",
          [item.quantity, item.id]
        )

        // Record sale
        console.log("Recording sale")
        await executeQuery<OkPacket>(
          "INSERT INTO sales (itemId, quantity, price, wholesalerId, date) VALUES (?, ?, ?, ?, NOW())",
          [item.id, item.quantity, item.price, item.wholesalerId]
        )
      }

      // Commit the transaction
      console.log("Committing transaction")
      await executeQueryDirect<OkPacket>("COMMIT")

      // Revalidate pages
      console.log("Revalidating pages")
      revalidatePath("/billing")
      revalidatePath("/inventory")
      revalidatePath("/reports")

      console.log("Bill save operation completed successfully")
      return { success: true, billId }
    } catch (error: any) {
      // Rollback the transaction in case of error
      console.error("Transaction error, rolling back:", error)
      await executeQueryDirect<OkPacket>("ROLLBACK")
      return { success: false, error: error.message || "Failed to save bill" }
    }
  } catch (error: any) {
    console.error("Database error:", error)
    return { success: false, error: error.message || "Database error occurred" }
  }
}

// Get recent bills
export async function getRecentBills(limit = 10): Promise<Bill[]> {
  try {
    const bills: any[] = await executeQuery("SELECT * FROM bills ORDER BY date DESC LIMIT ?", [limit])

    const result: Bill[] = []

    for (const bill of bills) {
      const billItems: any[] = await executeQuery(
        `SELECT bi.*, i.name, i.wholesalerId, w.name as wholesalerName
         FROM bill_items bi
         JOIN inventory_items i ON bi.item_id = i.id
         JOIN wholesalers w ON i.wholesalerId = w.id
         WHERE bi.bill_id = ?`,
        [bill.id],
      )

      result.push({
        id: bill.id,
        items: billItems.map((item) => ({
          id: item.item_id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          wholesalerId: item.wholesalerId,
          wholesalerName: item.wholesalerName,
        })),
        total: bill.total,
        amountReceived: bill.amount_received,
        change: bill.change_amount,
        date: new Date(bill.date).toISOString(),
      })
    }

    return result
  } catch (error) {
    console.error("Failed to get recent bills:", error)
    return []
  }
}

// Get bill by ID
export async function getBillById(billId: number): Promise<Bill | null> {
  try {
    const bills: any[] = await executeQuery("SELECT * FROM bills WHERE id = ?", [billId])

    if (bills.length === 0) {
      return null
    }

    const bill = bills[0]

    const billItems: any[] = await executeQuery(
      `SELECT bi.*, i.name, i.wholesalerId, w.name as wholesalerName
       FROM bill_items bi
       JOIN inventory_items i ON bi.item_id = i.id
       JOIN wholesalers w ON i.wholesalerId = w.id
       WHERE bi.bill_id = ?`,
      [bill.id],
    )

    return {
      id: bill.id,
      items: billItems.map((item) => ({
        id: item.item_id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.total,
        wholesalerId: item.wholesalerId,
        wholesalerName: item.wholesalerName,
      })),
      total: bill.total,
      amountReceived: bill.amount_received,
      change: bill.change_amount,
      date: new Date(bill.date).toISOString(),
    }
  } catch (error) {
    console.error("Failed to get bill by ID:", error)
    return null
  }
}

