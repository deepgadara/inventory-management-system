"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import { getItemsByWholesaler, deleteItem, type Item } from "@/app/actions/inventory-actions"
import EditItemModal from "./edit-item-modal"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface InventoryTableProps {
  wholesalerId: number
}

export default function InventoryTable({ wholesalerId }: InventoryTableProps) {
  const { toast } = useToast()
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<number | null>(null)

  useEffect(() => {
    const loadItems = async () => {
      setLoading(true)
      try {
        const data = await getItemsByWholesaler(wholesalerId)
        setItems(data)
      } catch (error) {
        console.error("Failed to load items:", error)
        toast({
          title: "Error",
          description: "Failed to load inventory items.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadItems()
  }, [wholesalerId, toast])

  const handleEdit = (item: Item) => {
    setEditingItem(item)
  }

  const handleDelete = async () => {
    if (itemToDelete) {
      try {
        const result = await deleteItem(itemToDelete)
        if (result.success) {
          setItems(items.filter((item) => item.id !== itemToDelete))
          toast({
            title: "Item Deleted",
            description: "The item has been deleted successfully.",
          })
        } else {
          toast({
            title: "Error",
            description: "Failed to delete the item.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Failed to delete item:", error)
        toast({
          title: "Error",
          description: "Failed to delete the item.",
          variant: "destructive",
        })
      }
    }
    setIsDeleteDialogOpen(false)
    setItemToDelete(null)
  }

  const confirmDelete = (itemId: number) => {
    setItemToDelete(itemId)
    setIsDeleteDialogOpen(true)
  }

  const handleEditSuccess = (updatedItem: Item) => {
    setItems(items.map((item) => (item.id === updatedItem.id ? updatedItem : item)))
    setEditingItem(null)
    toast({
      title: "Item Updated",
      description: "The item has been updated successfully.",
    })
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading inventory items...</div>
  }

  return (
    <div>
      {items.length > 0 ? (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead className="text-right">Wholesale Price (₹)</TableHead>
                <TableHead className="text-right">Sale Price (₹)</TableHead>
                <TableHead className="text-right">Profit (₹)</TableHead>
                <TableHead className="text-right">Total Value (₹)</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const profit = item.salePrice - item.wholesalePrice
                const totalValue = item.stock * item.wholesalePrice

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-right">{item.stock}</TableCell>
                    <TableCell className="text-right">₹{item.wholesalePrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">₹{item.salePrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right">₹{profit.toFixed(2)}</TableCell>
                    <TableCell className="text-right">₹{totalValue.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex justify-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => confirmDelete(item.id!)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 border rounded-lg">
          <p className="text-muted-foreground mb-4">No items found for this wholesaler.</p>
        </div>
      )}

      {editingItem && (
        <EditItemModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          onSuccess={handleEditSuccess}
          item={editingItem}
        />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the item from your inventory.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

