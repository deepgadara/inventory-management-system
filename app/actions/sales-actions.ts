"use server"

import { executeQuery } from "@/lib/db"
import type { SaleRecord } from "@/app/actions/inventory-actions"
import fs from "fs"
import path from "path"

// Get all sales (consolidated)
export async function getAllSales(): Promise<SaleRecord[]> {
  try {
    const results = await executeQuery(
      `
      SELECT 
        s.id, 
        s.itemId, 
        i.name as itemName, 
        s.quantity, 
        s.price, 
        (s.quantity * s.price) as total, 
        (s.quantity * (s.price - i.wholesalePrice)) as profit,
        s.wholesalerId, 
        s.date,
        w.name as wholesalerName
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON s.wholesalerId = w.id
      ORDER BY s.date DESC
    `
    )
    return results as SaleRecord[]
  } catch (error) {
    console.error("Failed to fetch all sales:", error)
    return []
  }
}

// Get sales by wholesaler
export async function getSalesByWholesaler(wholesalerId: number, startDate?: string, endDate?: string): Promise<SaleRecord[]> {
  try {
    let query = `
      SELECT 
        s.id, 
        s.itemId, 
        i.name as itemName, 
        s.quantity, 
        s.price, 
        (s.quantity * s.price) as total, 
        (s.quantity * (s.price - i.wholesalePrice)) as profit,
        s.wholesalerId, 
        s.date,
        w.name as wholesalerName
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON s.wholesalerId = w.id
      WHERE s.wholesalerId = ?
    `
    const params: any[] = [wholesalerId]

    if (startDate) {
      query += " AND s.date >= ?"
      params.push(startDate)
    }

    if (endDate) {
      query += " AND s.date <= ?"
      params.push(endDate)
    }

    query += " ORDER BY s.date DESC"

    const results = await executeQuery(query, params)
    return results as SaleRecord[]
  } catch (error) {
    console.error(`Failed to fetch sales for wholesaler ${wholesalerId}:`, error)
    return []
  }
}

// Get today's sales
export async function getTodaySales(): Promise<SaleRecord[]> {
  try {
    const results = await executeQuery(
      `
      SELECT 
        s.id, 
        s.itemId, 
        i.name as itemName, 
        s.quantity, 
        s.price, 
        (s.quantity * s.price) as total, 
        (s.quantity * (s.price - i.wholesalePrice)) as profit,
        s.wholesalerId, 
        s.date,
        w.name as wholesalerName
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON s.wholesalerId = w.id
      WHERE DATE(s.date) = CURDATE()
      ORDER BY s.date DESC
    `
    )
    return results as SaleRecord[]
  } catch (error) {
    console.error("Failed to fetch today's sales:", error)
    return []
  }
}

// Function to generate CSV content
function generateSalesCSV(sales: SaleRecord[]) {
  const headers = ["Date", "Item", "Wholesaler", "Quantity", "Price (₹)", "Total (₹)", "Profit (₹)"];
  const csvRows = [headers];

  // Group sales by date
  const groupedSales = sales.reduce((acc, sale) => {
    const date = new Date(sale.date!).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(sale);
    return acc;
  }, {} as Record<string, SaleRecord[]>);

  // Sort dates in descending order
  const sortedDates = Object.keys(groupedSales).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  // Add data rows grouped by date
  sortedDates.forEach(date => {
    const dateSales = groupedSales[date];
    dateSales.forEach(sale => {
      csvRows.push([
        date,
        sale.itemName,
        sale.wholesalerName,
        sale.quantity.toString(),
        Number(sale.price).toFixed(2),
        Number(sale.total).toFixed(2),
        Number(sale.profit).toFixed(2)
      ]);
    });

    // Add date summary
    const dateTotal = dateSales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
    const dateProfit = dateSales.reduce((sum, sale) => sum + Number(sale.profit || 0), 0);
    const dateItems = dateSales.reduce((sum, sale) => sum + Number(sale.quantity || 0), 0);

    csvRows.push([
      date,
      "TOTAL",
      "",
      dateItems.toString(),
      "",
      dateTotal.toFixed(2),
      dateProfit.toFixed(2)
    ]);

    // Add empty row for better readability
    csvRows.push([]);
  });

  return csvRows.map(row => row.join(",")).join("\n");
}

// Function to automatically store sales data as CSV
export async function storeDailySalesCSV() {
  try {
    // Get all sales data
    const sales = await getAllSales();
    
    // Generate CSV content
    const csvContent = generateSalesCSV(sales);
    
    // Create backups directory if it doesn't exist
    const backupsDir = path.join(process.cwd(), "backups", "sales");
    if (!fs.existsSync(backupsDir)) {
      fs.mkdirSync(backupsDir, { recursive: true });
    }

    // Generate filename with date
    const today = new Date();
    const fileName = `sales_history_${today.toISOString().split("T")[0]}.csv`;
    const filePath = path.join(backupsDir, fileName);

    // Write CSV file
    fs.writeFileSync(filePath, csvContent);

    return { success: true, message: `CSV file stored at ${filePath}` };
  } catch (error) {
    console.error("Failed to store sales CSV:", error);
    return { success: false, error: "Failed to store sales CSV file" };
  }
}

