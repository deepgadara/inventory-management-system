"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle, Printer } from "lucide-react"
import { getBillById, type Bill } from "@/app/actions/billing-actions"

interface BillSuccessModalProps {
  isOpen: boolean
  onClose: () => void
  billId?: number
}

export default function BillSuccessModal({ isOpen, onClose, billId }: BillSuccessModalProps) {
  const [bill, setBill] = useState<Bill | null>(null)

  useEffect(() => {
    if (isOpen && billId) {
      const loadBill = async () => {
        const billData = await getBillById(billId)
        setBill(billData)
      }

      loadBill()
    }
  }, [isOpen, billId])

  const handlePrint = () => {
    window.print()
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-3">
          <DialogTitle asChild>
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-6 w-6" />
              <span>Bill Saved Successfully</span>
            </div>
          </DialogTitle>
          <DialogDescription>
            Bill #{billId} has been saved and inventory has been updated.
          </DialogDescription>
        </DialogHeader>

        {bill && (
          <>
            <div className="mt-4">
              <div className="border rounded-md p-4">
                <div className="text-sm text-muted-foreground mb-2">Bill Summary</div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Items:</span>
                    <span>{bill.items.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount:</span>
                    <span>₹{bill.total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount Received:</span>
                    <span>₹{bill.amountReceived}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Change Returned:</span>
                    <span>₹{bill.change}</span>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print Bill
              </Button>
              <Button onClick={onClose}>Create New Bill</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

