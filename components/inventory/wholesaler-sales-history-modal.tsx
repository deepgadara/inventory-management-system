"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { History } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { SaleRecord } from "@/app/actions/inventory-actions"

interface WholesalerSalesHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  fetchSales: () => Promise<SaleRecord[]>
  wholesalerName: string
}

export default function WholesalerSalesHistoryModal({
  isOpen,
  onClose,
  fetchSales,
  wholesalerName,
}: WholesalerSalesHistoryModalProps) {
  const [sales, setSales] = useState<SaleRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      const loadSales = async () => {
        try {
          setLoading(true)
          setError(null)
          const data = await fetchSales()
          setSales(data)
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to load sales data")
        } finally {
          setLoading(false)
        }
      }

      loadSales()
    }
  }, [isOpen, fetchSales])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden">
        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2">
              <History className="h-5 w-5" />
              <DialogTitle>Sales History for {wholesalerName}</DialogTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Showing sales data for all transactions with {wholesalerName}
            </p>
          </DialogHeader>

          {loading ? (
            <div className="flex justify-center p-8">Loading sales data...</div>
          ) : error ? (
            <div className="flex justify-center p-8 text-red-500">{error}</div>
          ) : (
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Profit</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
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
                      <TableCell>{new Date(sale.date!).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                  {sales.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No sales data available
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

