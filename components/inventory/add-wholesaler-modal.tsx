"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Package, AlertCircle } from "lucide-react"
import { addWholesaler } from "@/app/actions/wholesaler-actions"

interface AddWholesalerModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (wholesaler: { id: number; name: string; itemCount: number }) => void
}

export default function AddWholesalerModal({ isOpen, onClose, onSuccess }: AddWholesalerModalProps) {
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const result = await addWholesaler(name)
      if (result.success) {
        onSuccess(result.wholesaler)
      } else {
        setError(result.error || "Failed to add wholesaler")
      }
    } catch (error) {
      console.error("Failed to add wholesaler:", error)
      setError(error instanceof Error ? error.message : "Failed to add wholesaler")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-1.5 rounded-full">
                <Package className="h-4 w-4 text-primary" />
              </div>
              <DialogTitle>Add New Wholesaler</DialogTitle>
            </div>
            <p className="text-sm text-muted-foreground">Add a new wholesaler to your inventory system</p>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Wholesaler Name
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter wholesaler name"
                required
                className="border-gray-300"
              />
              {error && (
                <div className="flex items-center gap-1.5 text-red-500 text-sm mt-1.5">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-gray-900 hover:bg-gray-800">
                {isSubmitting ? "Adding..." : "Add Wholesaler"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

