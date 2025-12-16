"use server"

import { executeQuery, executeQueryDirect, pool } from "@/lib/db"
import { revalidatePath } from "next/cache"
import type { Wholesaler } from "./inventory-actions"
import { PoolConnection } from "mysql2/promise"

// Add new wholesaler
export async function addWholesaler(name: string): Promise<{
  success: boolean
  error?: string
  wholesaler?: { id: number; name: string; itemCount: number }
}> {
  try {
    const result = await executeQuery(
      "INSERT INTO wholesalers (name) VALUES (?)",
      [name]
    ) as { insertId: number }

    if (result && result.insertId) {
      const newWholesaler = {
        id: result.insertId,
        name,
        itemCount: 0,
      }
      revalidatePath("/inventory/wholesalers")
      return { success: true, wholesaler: newWholesaler }
    }

    return { success: false, error: "Failed to add wholesaler" }
  } catch (error) {
    console.error("Error adding wholesaler:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add wholesaler",
    }
  }
}

// Update wholesaler
export async function updateWholesaler(id: number, name: string) {
  try {
    await executeQuery("UPDATE wholesalers SET name = ? WHERE id = ?", [name, id])
    revalidatePath("/inventory/wholesalers")
    return { success: true }
  } catch (error) {
    console.error("Failed to update wholesaler:", error)
    return { success: false, error: "Failed to update wholesaler" }
  }
}

// Delete wholesaler
export async function deleteWholesaler(id: number) {
  let connection: PoolConnection | undefined;
  try {
    // Get a connection from the pool
    connection = await pool.getConnection();
    
    // Start transaction
    await connection.beginTransaction();

    try {
      // 1. Delete bill items for items belonging to this wholesaler
      await connection.execute(
        `DELETE FROM bill_items 
         WHERE item_id IN (
           SELECT id FROM inventory_items WHERE wholesalerId = ?
         )`,
        [id]
      );

      // 2. Delete bills that have no items left
      await connection.execute(
        `DELETE FROM bills 
         WHERE id NOT IN (
           SELECT DISTINCT bill_id FROM bill_items
         )`
      );

      // 3. Delete sales records
      await connection.execute("DELETE FROM sales WHERE wholesalerId = ?", [id]);

      // 4. Delete inventory items
      await connection.execute("DELETE FROM inventory_items WHERE wholesalerId = ?", [id]);

      // 5. Finally, delete the wholesaler
      await connection.execute("DELETE FROM wholesalers WHERE id = ?", [id]);

      // Commit transaction
      await connection.commit();

      revalidatePath("/inventory/wholesalers");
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
    console.error("Failed to delete wholesaler:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to delete wholesaler" 
    };
  }
}

// Get wholesaler item count
export async function getWholesalerItemCount(wholesalerId: number): Promise<number> {
  try {
    const result = await executeQuery(
      "SELECT COUNT(*) as count FROM inventory_items WHERE wholesalerId = ?",
      [wholesalerId]
    ) as { count: number }[];
    return result[0].count;
  } catch (error) {
    console.error(`Failed to get item count for wholesaler ${wholesalerId}:`, error);
    return 0;
  }
}

// Get all wholesalers with item counts
export async function getWholesalersWithItemCounts(): Promise<(Wholesaler & { itemCount: number })[]> {
  try {
    const wholesalers = await executeQuery(`
      SELECT w.id, w.name, COUNT(i.id) as itemCount 
      FROM wholesalers w
      LEFT JOIN inventory_items i ON w.id = i.wholesalerId
      GROUP BY w.id
      ORDER BY w.name
    `) as (Wholesaler & { itemCount: number })[];
    return wholesalers;
  } catch (error) {
    console.error("Failed to fetch wholesalers with item counts:", error);
    return [];
  }
}

