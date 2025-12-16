'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X } from 'lucide-react'
import { updateItem, type Item } from '@/app/actions/inventory-actions'

interface EditItemModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (item: Item) => void
  item: Item
}

export default function EditItemModal({ isOpen, onClose, onSuccess, item }: EditItemModalProps) {
  const [formData, setFormData] = useState<Item>({...item})
  const [profit, setProfit] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    setProfit(formData.salePrice - formData.wholesalePrice)
  }, [formData.salePrice, formData.wholesalePrice])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: name === 'name' ? value : parseFloat(value) || 0
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const result = await updateItem(formData)
      if (result.success) {
        onSuccess(formData)
      }
    } catch (error) {
      console.error('Failed to update item:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-xl font-semibold">Edit Item</h2>
              <p className="text-sm text-muted-foreground">
                Update details for {item.name}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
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
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}

