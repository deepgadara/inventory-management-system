'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Package } from 'lucide-react'
import { addItem, type Wholesaler } from '@/app/actions/inventory-actions'

interface AddItemModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  wholesaler: Wholesaler
}

export default function AddItemModal({ isOpen, onClose, onSuccess, wholesaler }: AddItemModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    stock: 0,
    wholesalePrice: 0,
    salePrice: 0
  })
  const [profit, setProfit] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setProfit(formData.salePrice - formData.wholesalePrice)
  }, [formData.salePrice, formData.wholesalePrice])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'name' ? value : parseFloat(value) || 0
    })
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const result = await addItem({
        ...formData,
        wholesalerId: wholesaler.id
      })

      if (result.success) {
        onSuccess()
        setFormData({
          name: '',
          stock: 0,
          wholesalePrice: 0,
          salePrice: 0
        })
      } else {
        setError(result.error || 'Failed to add item')
      }
    } catch (error) {
      console.error('Failed to add item:', error)
      setError(error instanceof Error ? error.message : 'Failed to add item')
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
              <DialogTitle>Add New Item</DialogTitle>
            </div>
            <p className="text-sm text-muted-foreground">
              Add a new item to {wholesaler.name}'s inventory.
            </p>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Item Name
              </label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="stock" className="text-sm font-medium">
                Stock Quantity
              </label>
              <Input
                id="stock"
                name="stock"
                type="number"
                min="0"
                value={formData.stock || ''}
                onChange={handleChange}
                required
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="wholesalePrice" className="text-sm font-medium">
                Wholesale Price (₹)
              </label>
              <Input
                id="wholesalePrice"
                name="wholesalePrice"
                type="number"
                min="0"
                step="0.01"
                value={formData.wholesalePrice || ''}
                onChange={handleChange}
                required
                className="border-gray-300"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="salePrice" className="text-sm font-medium">
                Sale Price (₹)
              </label>
              <Input
                id="salePrice"
                name="salePrice"
                type="number"
                min="0"
                step="0.01"
                value={formData.salePrice || ''}
                onChange={handleChange}
                required
                className="border-gray-300"
              />
            </div>
            
            <div className="bg-green-50 p-3 rounded-md text-sm text-green-700">
              Profit per item: ₹{profit.toFixed(2)}
            </div>

            {error && (
              <div className="bg-red-50 p-3 rounded-md text-sm text-red-700">
                {error}
              </div>
            )}
            
            <div className="flex justify-end gap-2 pt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-gray-900 hover:bg-gray-800"
              >
                {isSubmitting ? 'Adding...' : 'Add Item'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

