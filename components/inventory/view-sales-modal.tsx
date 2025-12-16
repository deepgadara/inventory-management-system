"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { BarChart2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import type { SaleRecord } from "@/app/actions/inventory-actions"

interface ViewSalesModalProps {
  isOpen: boolean
  onClose: () => void
  fetchSales: (startDate?: string, endDate?: string) => Promise<SaleRecord[]>
  wholesalerName: string
}

interface GroupedSales {
  date: string
  sales: SaleRecord[]
  total: number
  profit: number
  itemsSold: number
}

export default function ViewSalesModal({
  isOpen,
  onClose,
  fetchSales,
  wholesalerName,
}: ViewSalesModalProps) {
  const [sales, setSales] = useState<SaleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")
  const [totals, setTotals] = useState({
    totalSales: 0,
    totalItemsSold: 0,
    totalProfit: 0,
  })

  useEffect(() => {
    if (isOpen) {
      loadSales()
    }
  }, [isOpen, startDate, endDate])

  const loadSales = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchSales(startDate, endDate)
      if (!Array.isArray(data)) {
        throw new Error("Invalid data format received")
      }
      setSales(data)

      // Calculate totals
      const totalSales = data.length
      const totalItemsSold = data.reduce((sum, sale) => sum + (sale?.quantity || 0), 0)
      const totalProfit = data.reduce((sum, sale) => sum + (sale?.profit || 0), 0)

      setTotals({
        totalSales,
        totalItemsSold,
        totalProfit,
      })
    } catch (error) {
      console.error("Failed to load sales:", error)
      setError("Failed to load sales data. Please try again.")
      setSales([])
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number | null | undefined) => {
    try {
      if (value === null || value === undefined) return "₹0.00"
      const numValue = Number(value)
      if (isNaN(numValue)) return "₹0.00"
      return `₹${numValue.toFixed(2)}`
    } catch (error) {
      return "₹0.00"
    }
  }

  const groupSalesByDate = (sales: SaleRecord[]): GroupedSales[] => {
    const grouped = sales.reduce((acc, sale) => {
      const date = new Date(sale.date!).toLocaleDateString()
      if (!acc[date]) {
        acc[date] = {
          date,
          sales: [],
          total: 0,
          profit: 0,
          itemsSold: 0,
        }
      }
      acc[date].sales.push(sale)
      acc[date].total += Number(sale.total || 0)
      acc[date].profit += Number(sale.profit || 0)
      acc[date].itemsSold += Number(sale.quantity || 0)
      return acc
    }, {} as Record<string, GroupedSales>)

    return Object.values(grouped).sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
  }

  const groupedSales = groupSalesByDate(sales)

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden max-h-[90vh]">
        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2">
              <BarChart2 className="h-5 w-5" />
              <DialogTitle>Sales for {wholesalerName}</DialogTitle>
            </div>
            <p className="text-sm text-muted-foreground">Showing sales data for {wholesalerName}</p>
          </DialogHeader>

          {/* Date Filters */}
          <div className="flex gap-4 mb-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-[200px]"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">End Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-[200px]"
              />
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => {
                setStartDate("")
                setEndDate("")
                loadSales()
              }}>
                Clear Filters
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center p-8">Loading sales data...</div>
          ) : error ? (
            <div className="flex justify-center p-8 text-red-500">{error}</div>
          ) : (
            <div className="border rounded-md overflow-auto relative" style={{ maxHeight: "calc(90vh - 250px)" }}>
              {groupedSales.map((group) => (
                <div key={group.date} className="border-b last:border-b-0">
                  <div className="bg-gray-50 px-4 py-2 font-medium">
                    {group.date} • Total: {formatCurrency(group.total)} • Profit: {formatCurrency(group.profit)} • Items Sold: {group.itemsSold}
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead className="text-right">Price (₹)</TableHead>
                        <TableHead className="text-right">Total (₹)</TableHead>
                        <TableHead className="text-right">Profit (₹)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {group.sales.map((sale) => (
                        <TableRow key={sale?.id || Math.random()}>
                          <TableCell className="font-medium">{sale?.itemName || "Unknown Item"}</TableCell>
                          <TableCell className="text-right">{sale?.quantity || 0}</TableCell>
                          <TableCell className="text-right">{formatCurrency(Number(sale?.price))}</TableCell>
                          <TableCell className="text-right">{formatCurrency(Number(sale?.total))}</TableCell>
                          <TableCell className="text-right">{formatCurrency(Number(sale?.profit))}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ))}
              {groupedSales.length === 0 && (
                <div className="text-center p-4 text-muted-foreground">
                  No sales records found.
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center mt-4">
            <div className="text-sm text-muted-foreground">
              Total Sales: {totals.totalSales} • Total Items Sold: {totals.totalItemsSold} • Total Profit: {formatCurrency(totals.totalProfit)}
            </div>
            <Button variant="default" className="bg-gray-900 hover:bg-gray-800" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

