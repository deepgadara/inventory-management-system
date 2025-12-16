"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { History, RotateCcw, Copy, Download } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import type { SaleRecord } from "@/app/actions/inventory-actions"
import { getTodaySales } from "@/app/actions/sales-actions"

interface SalesHistoryModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SalesHistoryModal({ isOpen, onClose }: SalesHistoryModalProps) {
  const [sales, setSales] = useState<SaleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDate, setShowDate] = useState(true)
  const [totals, setTotals] = useState({
    totalSales: 0,
    totalItemsSold: 0,
    totalProfit: 0,
  })

  const loadSales = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getTodaySales()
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

  useEffect(() => {
    if (isOpen) {
      loadSales()
    } else {
      // Clear data when modal is closed
      setSales([])
      setTotals({
        totalSales: 0,
        totalItemsSold: 0,
        totalProfit: 0,
      })
    }
  }, [isOpen])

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

  const handleCopyToClipboard = () => {
    if (!sales || sales.length === 0) return;

    // Create headers
    const headers = ["Item", "Wholesaler", "Quantity", "Price", "Total", "Profit"];
    if (showDate) headers.push("Date");
    
    // Create rows
    let rows: string[] = [];
    
    // Add headers
    rows.push(headers.join("\t"));

    // Add data rows
    sales.forEach((sale) => {
      const rowData = [
        sale.itemName,
        sale.wholesalerName,
        sale.quantity.toString(),
        sale.price.toString(),
        sale.total.toString(),
        sale.profit.toString(),
      ];
      if (showDate) {
        rowData.push(new Date(sale.date!).toLocaleString());
      }
      rows.push(rowData.join("\t"));
    });

    // Add totals
    const totalRow = [
      "Grand Total",
      "",
      sales.reduce((sum, sale) => sum + (sale.quantity || 0), 0).toString(),
      "",
      sales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0).toFixed(2),
      sales.reduce((sum, sale) => sum + (Number(sale.profit) || 0), 0).toFixed(2),
    ];
    if (showDate) totalRow.push("");
    rows.push(totalRow.join("\t"));

    // Copy to clipboard
    navigator.clipboard.writeText(rows.join("\n"));
  };

  const exportToCSV = async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const response = await fetch(`/api/sales/download/${today}`);
      
      if (!response.ok) {
        throw new Error("Failed to download CSV file");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `sales_history_${today}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download CSV:", error);
      // You might want to show an error message to the user here
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        onClose()
      }
    }}>
      <DialogContent className="sm:max-w-[1000px] p-0 overflow-hidden max-h-[90vh]">
        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5" />
                <DialogTitle>Today's Sales History</DialogTitle>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="showDate" 
                    checked={showDate} 
                    onCheckedChange={(checked) => setShowDate(checked as boolean)}
                  />
                  <label htmlFor="showDate" className="text-sm">Show Date</label>
                </div>
                <Button variant="outline" size="icon" onClick={handleCopyToClipboard}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={exportToCSV}>
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Showing today's sales data across all transactions</p>
          </DialogHeader>

          {loading ? (
            <div className="flex justify-center p-8">Loading sales data...</div>
          ) : error ? (
            <div className="flex justify-center p-8 text-red-500">{error}</div>
          ) : (
            <div className="border rounded-md overflow-auto relative" style={{ maxHeight: "calc(90vh - 250px)" }}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="sticky top-0 bg-white z-10">Item</TableHead>
                    <TableHead className="sticky top-0 bg-white z-10 text-right">Quantity</TableHead>
                    <TableHead className="sticky top-0 bg-white z-10 text-right">Price</TableHead>
                    <TableHead className="sticky top-0 bg-white z-10 text-right">Total</TableHead>
                    <TableHead className="sticky top-0 bg-white z-10 text-right">Profit</TableHead>
                    {showDate && <TableHead className="sticky top-0 bg-white z-10">Date</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.length > 0 ? (
                    <>
                      {sales.map((sale) => (
                        <TableRow key={sale.id}>
                          <TableCell>
                            <div>
                              <div>{sale.itemName}</div>
                              <div className="text-xs text-muted-foreground">{sale.wholesalerName}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">{sale.quantity}</TableCell>
                          <TableCell className="text-right">₹{sale.price}</TableCell>
                          <TableCell className="text-right">₹{sale.total}</TableCell>
                          <TableCell className="text-right">₹{sale.profit}</TableCell>
                          {showDate && <TableCell>{new Date(sale.date!).toLocaleString()}</TableCell>}
                        </TableRow>
                      ))}
                      <TableRow className="border-t-2 font-bold">
                        <TableCell>Grand Total</TableCell>
                        <TableCell className="text-right">
                          {sales.reduce((sum, sale) => sum + (sale.quantity || 0), 0)}
                        </TableCell>
                        <TableCell className="text-right"></TableCell>
                        <TableCell className="text-right">
                          ₹{sales.reduce((sum, sale) => sum + (Number(sale.total) || 0), 0).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          ₹{sales.reduce((sum, sale) => sum + (Number(sale.profit) || 0), 0).toFixed(2)}
                        </TableCell>
                        {showDate && <TableCell></TableCell>}
                      </TableRow>
                    </>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No sales data available for today
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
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

