"use server"

import { executeQuery } from "@/lib/db"

export type ReportPeriod = "today" | "yesterday" | "last7days" | "last30days" | "thismonth" | "lastmonth" | "custom" | "thisweek"

interface SaleRecord {
  itemName: string
  wholesalerName?: string
  quantity: number
  remainingStock: number
  wholesalePrice: number
  revenue: number
  saleDate?: Date
}

interface SalesReportData {
  items: SaleRecord[]
  totalRevenue: number
  totalSales: number
  totalItems: number
  totalProfit: number
  date: string
}

interface QueryRow {
  item_name: string
  wholesaler_name: string
  quantity: string
  remaining_stock: string
  wholesale_price: string
  revenue: string
  sale_date?: string
}

// Get daily sales report for a single day
export async function getDailySalesReport(date: string, wholesalerId?: number): Promise<SalesReportData> {
  try {
    const params: any[] = [date]
    let query = `
      SELECT 
        i.name as item_name,
        w.name as wholesaler_name,
        SUM(s.quantity) as quantity,
        MAX(i.stock) as remaining_stock,
        MAX(i.wholesalePrice) as wholesale_price,
        SUM(s.quantity * s.price) as revenue,
        SUM(s.quantity * (s.price - i.wholesalePrice)) as profit,
        DATE(s.date) as sale_date
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON i.wholesalerId = w.id
      WHERE DATE(s.date) = ?
    `

    if (wholesalerId) {
      query += ` AND w.id = ?`
      params.push(wholesalerId)
    }

    query += `
      GROUP BY i.name, w.name
      ORDER BY w.name, i.name
    `

    const result = await executeQuery(query, params)

    // Transform the results
    const items = (result as QueryRow[]).map((row: QueryRow): SaleRecord => ({
      itemName: row.item_name,
      wholesalerName: row.wholesaler_name,
      quantity: parseInt(row.quantity),
      remainingStock: parseInt(row.remaining_stock),
      wholesalePrice: parseFloat(row.wholesale_price),
      revenue: parseFloat(row.revenue),
      saleDate: row.sale_date ? new Date(row.sale_date) : undefined
    }))

    // Calculate total revenue and other metrics
    const totalRevenue = items.reduce((sum: number, item: SaleRecord) => sum + item.revenue, 0)
    const totalItems = items.reduce((sum: number, item: SaleRecord) => sum + item.quantity, 0)
    const totalProfit = items.reduce((sum: number, item: SaleRecord) => sum + (item.revenue - (item.quantity * item.wholesalePrice)), 0)

    return {
      items,
      totalRevenue,
      totalSales: items.length,
      totalItems,
      totalProfit,
      date
    }
  } catch (error) {
    console.error("Failed to get daily sales report:", error)
    return {
      items: [],
      totalRevenue: 0,
      totalSales: 0,
      totalItems: 0,
      totalProfit: 0,
      date
    }
  }
}

// Get daily sales report for a date range
export async function getDailySalesReportRange(
  startDate: string,
  endDate: string,
  wholesalerId?: number
): Promise<SalesReportData> {
  try {
    const params: any[] = [startDate, endDate]
    let query = `
      SELECT 
        i.name as item_name,
        w.name as wholesaler_name,
        SUM(s.quantity) as quantity,
        MAX(i.stock) as remaining_stock,
        MAX(i.wholesalePrice) as wholesale_price,
        SUM(s.quantity * s.price) as revenue,
        SUM(s.quantity * (s.price - i.wholesalePrice)) as profit,
        DATE(s.date) as sale_date
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON i.wholesalerId = w.id
      WHERE DATE(s.date) BETWEEN ? AND ?
    `

    if (wholesalerId) {
      query += ` AND w.id = ?`
      params.push(wholesalerId)
    }

    query += `
      GROUP BY i.name, w.name
      ORDER BY w.name, i.name
    `

    const result = await executeQuery(query, params)

    // Transform the results
    const items = (result as QueryRow[]).map((row: QueryRow): SaleRecord => ({
      itemName: row.item_name,
      wholesalerName: row.wholesaler_name,
      quantity: parseInt(row.quantity),
      remainingStock: parseInt(row.remaining_stock),
      wholesalePrice: parseFloat(row.wholesale_price),
      revenue: parseFloat(row.revenue),
      saleDate: row.sale_date ? new Date(row.sale_date) : undefined
    }))

    // Sort items by date in descending order
    items.sort((a, b) => {
      if (!a.saleDate || !b.saleDate) return 0;
      return b.saleDate.getTime() - a.saleDate.getTime();
    });

    // Calculate total revenue and other metrics
    const totalRevenue = items.reduce((sum: number, item: SaleRecord) => sum + item.revenue, 0)
    const totalItems = items.reduce((sum: number, item: SaleRecord) => sum + item.quantity, 0)
    const totalProfit = items.reduce((sum: number, item: SaleRecord) => sum + (item.revenue - (item.quantity * item.wholesalePrice)), 0)

    return {
      items,
      totalRevenue,
      totalSales: items.length,
      totalItems,
      totalProfit,
      date: `${startDate} to ${endDate}`
    }
  } catch (error) {
    console.error("Failed to get daily sales report range:", error)
    return {
      items: [],
      totalRevenue: 0,
      totalSales: 0,
      totalItems: 0,
      totalProfit: 0,
      date: `${startDate} to ${endDate}`
    }
  }
}

// Get weekend sales report
export async function getWeekendSalesReport(
  startDate: string,
  endDate: string,
  wholesalerId?: number
): Promise<SalesReportData> {
  try {
    const params: any[] = [startDate, endDate]
    let query = `
      SELECT 
        i.name as item_name,
        w.name as wholesaler_name,
        SUM(s.quantity) as quantity,
        MAX(i.stock) as remaining_stock,
        MAX(i.wholesalePrice) as wholesale_price,
        SUM(s.quantity * s.price) as revenue,
        SUM(s.quantity * (s.price - i.wholesalePrice)) as profit
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON i.wholesalerId = w.id
      WHERE DATE(s.date) BETWEEN ? AND ?
    `

    if (wholesalerId) {
      query += ` AND w.id = ?`
      params.push(wholesalerId)
    }

    query += `
      GROUP BY i.name, w.name
      ORDER BY w.name, i.name
    `

    const result = await executeQuery(query, params)

    // Transform the results
    const items = (result as QueryRow[]).map((row: QueryRow): SaleRecord => ({
      itemName: row.item_name,
      wholesalerName: row.wholesaler_name,
      quantity: parseInt(row.quantity),
      remainingStock: parseInt(row.remaining_stock),
      wholesalePrice: parseFloat(row.wholesale_price),
      revenue: parseFloat(row.revenue)
    }))

    // Calculate total revenue and other metrics
    const totalRevenue = items.reduce((sum: number, item: SaleRecord) => sum + item.revenue, 0)
    const totalItems = items.reduce((sum: number, item: SaleRecord) => sum + item.quantity, 0)
    const totalProfit = items.reduce((sum: number, item: SaleRecord) => sum + (item.revenue - (item.quantity * item.wholesalePrice)), 0)

    return {
      items,
      totalRevenue,
      totalSales: items.length,
      totalItems,
      totalProfit,
      date: `${startDate} to ${endDate}`
    }
  } catch (error) {
    console.error("Failed to get weekend sales report:", error)
    return {
      items: [],
      totalRevenue: 0,
      totalSales: 0,
      totalItems: 0,
      totalProfit: 0,
      date: `${startDate} to ${endDate}`
    }
  }
}

// Get wholesaler sales report
export async function getWholesalerSalesReport(
  wholesalerId: number,
  startDate?: string,
  endDate?: string
): Promise<SalesReportData> {
  try {
    const params: any[] = [wholesalerId]
    let query = `
      SELECT 
        i.name as item_name,
        w.name as wholesaler_name,
        SUM(s.quantity) as quantity,
        MAX(i.stock) as remaining_stock,
        MAX(i.wholesalePrice) as wholesale_price,
        SUM(s.quantity * s.price) as revenue,
        SUM(s.quantity * (s.price - i.wholesalePrice)) as profit
      FROM sales s
      JOIN inventory_items i ON s.itemId = i.id
      JOIN wholesalers w ON i.wholesalerId = w.id
      WHERE i.wholesalerId = ?
    `

    if (startDate && endDate) {
      query += ` AND DATE(s.date) BETWEEN ? AND ?`
      params.push(startDate, endDate)
    }

    query += `
      GROUP BY i.name, w.name
      ORDER BY i.name
    `

    const result = await executeQuery(query, params)

    // Transform the results
    const items = (result as QueryRow[]).map((row: QueryRow): SaleRecord => ({
      itemName: row.item_name,
      wholesalerName: row.wholesaler_name,
      quantity: parseInt(row.quantity),
      remainingStock: parseInt(row.remaining_stock),
      wholesalePrice: parseFloat(row.wholesale_price),
      revenue: parseFloat(row.revenue)
    }))

    // Calculate total revenue and other metrics
    const totalRevenue = items.reduce((sum: number, item: SaleRecord) => sum + item.revenue, 0)
    const totalItems = items.reduce((sum: number, item: SaleRecord) => sum + item.quantity, 0)
    const totalProfit = items.reduce((sum: number, item: SaleRecord) => sum + (item.revenue - (item.quantity * item.wholesalePrice)), 0)

    return {
      items,
      totalRevenue,
      totalSales: items.length,
      totalItems,
      totalProfit,
      date: startDate && endDate ? `${startDate} to ${endDate}` : "All Time"
    }
  } catch (error) {
    console.error("Failed to get wholesaler sales report:", error)
    return {
      items: [],
      totalRevenue: 0,
      totalSales: 0,
      totalItems: 0,
      totalProfit: 0,
      date: startDate && endDate ? `${startDate} to ${endDate}` : "All Time"
    }
  }
}

