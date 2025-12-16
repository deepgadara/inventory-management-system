"use server"

import { executeQuery, pool } from "@/lib/db"
import { revalidatePath } from "next/cache"
import { PoolConnection } from "mysql2/promise"

export type Item = {
  id?: number
  name: string
  stock: number
  wholesalePrice: number
  salePrice: number
  wholesalerId: number
}

export type Wholesaler = {
  id: number
  name: string
}

export type SaleRecord = {
  id?: number
  itemId: number
  itemName: string
  quantity: number
  price: number
  total: number
  profit: number
  wholesalerId: number
  wholesalerName: string
  date?: string
}

// Get all wholesalers
export async function getWholesalers(): Promise<Wholesaler[]> {
  try {
    const results = await executeQuery("SELECT * FROM wholesalers ORDER BY name")
    return results as Wholesaler[]
  } catch (error) {
    console.error("Failed to fetch wholesalers:", error)
    return []
  }
}

// Get items by wholesaler ID
export async function getItemsByWholesaler(wholesalerId: number): Promise<Item[]> {
  try {
    const results = await executeQuery("SELECT * FROM inventory_items WHERE wholesalerId = ? ORDER BY name", [
      wholesalerId,
    ])
    return results as Item[]
  } catch (error) {
    console.error(`Failed to fetch items for wholesaler ${wholesalerId}:`, error)
    return []
  }
}

// Add new item
export async function addItem(item: Item) {
  try {
    await executeQuery(
      "INSERT INTO inventory_items (name, stock, wholesalePrice, salePrice, wholesalerId) VALUES (?, ?, ?, ?, ?)",
      [item.name, item.stock, item.wholesalePrice, item.salePrice, item.wholesalerId],
    )
    revalidatePath("/inventory")
    return { success: true }
  } catch (error) {
    console.error("Failed to add item:", error)
    return { success: false, error: "Failed to add item" }
  }
}

// Update item
export async function updateItem(item: Item) {
  try {
    await executeQuery(
      "UPDATE inventory_items SET name = ?, stock = ?, wholesalePrice = ?, salePrice = ? WHERE id = ?",
      [item.name, item.stock, item.wholesalePrice, item.salePrice, item.id],
    )
    revalidatePath("/inventory")
    return { success: true }
  } catch (error) {
    console.error("Failed to update item:", error)
    return { success: false, error: "Failed to update item" }
  }
}

// Delete item
export async function deleteItem(itemId: number) {
  let connection: PoolConnection | undefined;
  try {
    // Get a connection from the pool
    connection = await pool.getConnection();
    
    // Start transaction
    await connection.beginTransaction();

    try {
      // 1. Delete bill items first
      await connection.execute("DELETE FROM bill_items WHERE item_id = ?", [itemId]);

      // 2. Delete sales records
      await connection.execute("DELETE FROM sales WHERE itemId = ?", [itemId]);

      // 3. Finally, delete the inventory item
      await connection.execute("DELETE FROM inventory_items WHERE id = ?", [itemId]);

      // Commit transaction
      await connection.commit();

      revalidatePath("/inventory");
      return { success: true };
    } catch (error) {
      // If there's an error, rollback the transaction
      if (connection) {
        await connection.rollback();
      }
      throw error;
    } finally {
      // Always release the connection
      if (connection) {
        connection.release();
      }
    }
  } catch (error) {
    console.error("Failed to delete item:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to delete item" 
    };
  }
}

// Get all sales (consolidated)
export async function getAllSales(): Promise<SaleRecord[]> {
  try {
    const results = await executeQuery(`
      SELECT 
        s.id, 
        s.itemId, 
        i.name as itemName, 
        s.quantity, 
        CAST(s.price AS DECIMAL(10,2)) as price, 
        CAST((s.quantity * s.price) AS DECIMAL(10,2)) as total, 
        CAST((s.quantity * (s.price - i.wholesalePrice)) AS DECIMAL(10,2)) as profit,
        s.wholesalerId, 
        s.date,
        w.name as wholesalerName
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON s.wholesalerId = w.id
      ORDER BY s.date DESC
    `)
    return results as SaleRecord[]
  } catch (error) {
    console.error("Failed to fetch all sales:", error)
    return []
  }
}

// Get sales by wholesaler
export async function getSalesByWholesaler(wholesalerId: number): Promise<SaleRecord[]> {
  try {
    const results = await executeQuery(
      `
      SELECT 
        s.id, 
        s.itemId, 
        i.name as itemName, 
        s.quantity, 
        CAST(s.price AS DECIMAL(10,2)) as price, 
        CAST((s.quantity * s.price) AS DECIMAL(10,2)) as total, 
        CAST((s.quantity * (s.price - i.wholesalePrice)) AS DECIMAL(10,2)) as profit,
        s.wholesalerId, 
        s.date,
        w.name as wholesalerName
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON s.wholesalerId = w.id
      WHERE s.wholesalerId = ?
      ORDER BY s.date DESC
    `,
      [wholesalerId],
    )
    return results as SaleRecord[]
  } catch (error) {
    console.error(`Failed to fetch sales for wholesaler ${wholesalerId}:`, error)
    return []
  }
}

// Record a sale
export async function recordSale(sale: { itemId: number; quantity: number; price: number; wholesalerId: number }) {
  try {
    // Insert the sale record
    await executeQuery("INSERT INTO sales (itemId, quantity, price, wholesalerId, date) VALUES (?, ?, ?, ?, NOW())", [
      sale.itemId,
      sale.quantity,
      sale.price,
      sale.wholesalerId,
    ])

    // Update the inventory stock
    await executeQuery("UPDATE inventory_items SET stock = stock - ? WHERE id = ?", [sale.quantity, sale.itemId])

    revalidatePath("/inventory")
    return { success: true }
  } catch (error) {
    console.error("Failed to record sale:", error)
    return { success: false, error: "Failed to record sale" }
  }
}

