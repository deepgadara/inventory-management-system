"use client"

import { useState } from "react"
import {
  ChevronDown,
  ChevronRight,
  Package,
  Pencil,
  Trash2,
  Plus,
  BarChart2,
  History,
  ExternalLink,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"
import { deleteWholesaler } from "@/app/actions/wholesaler-actions"
import AddWholesalerModal from "./add-wholesaler-modal"
import EditWholesalerModal from "./edit-wholesaler-modal"
import WholesalerSalesHistoryModal from "./wholesaler-sales-history-modal"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getSalesByWholesaler } from "@/app/actions/sales-actions"

interface FlexibleWholesalerTabsProps {
  wholesalers: {
    id: number
    name: string
    itemCount: number
    items?: {
      id: number
      name: string
      stock: number
      wholesalePrice: number
      salePrice: number
    }[]
  }[]
  onWholesalerSelect: (wholesalerId: number) => void
  activeWholesalerId?: number
  onRefreshData: () => void
}

export default function FlexibleWholesalerTabs({
  wholesalers,
  onWholesalerSelect,
  activeWholesalerId,
  onRefreshData,
}: FlexibleWholesalerTabsProps) {
  const { toast } = useToast()
  const [expandedWholesalers, setExpandedWholesalers] = useState<number[]>([])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingWholesaler, setEditingWholesaler] = useState<{ id: number; name: string } | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [wholesalerToDelete, setWholesalerToDelete] = useState<number | null>(null)
  const [isSalesHistoryModalOpen, setIsSalesHistoryModalOpen] = useState(false)
  const [selectedWholesalerForSales, setSelectedWholesalerForSales] = useState<{ id: number; name: string } | null>(
    null,
  )

  const toggleExpand = (wholesalerId: number) => {
    setExpandedWholesalers((prev) =>
      prev.includes(wholesalerId) ? prev.filter((id) => id !== wholesalerId) : [...prev, wholesalerId],
    )
  }

  const handleAddSuccess = () => {
    setIsAddModalOpen(false)
    onRefreshData()
    toast({
      title: "Wholesaler Added",
      description: "The wholesaler has been added successfully.",
    })
  }

  const handleEditSuccess = () => {
    setEditingWholesaler(null)
    onRefreshData()
    toast({
      title: "Wholesaler Updated",
      description: "The wholesaler has been updated successfully.",
    })
  }

  const confirmDelete = (id: number) => {
    setWholesalerToDelete(id)
    setIsDeleteDialogOpen(true)
  }

  const handleDelete = async () => {
    if (wholesalerToDelete) {
      try {
        const result = await deleteWholesaler(wholesalerToDelete)

        if (result.success) {
          onRefreshData()
          toast({
            title: "Wholesaler Deleted",
            description: "The wholesaler has been deleted successfully.",
          })
        } else {
          toast({
            title: "Cannot Delete Wholesaler",
            description: result.error || "Failed to delete the wholesaler.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Failed to delete wholesaler:", error)
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Failed to delete the wholesaler.",
          variant: "destructive",
        })
      }
    }

    setIsDeleteDialogOpen(false)
    setWholesalerToDelete(null)
  }

  const openSalesHistory = (wholesaler: { id: number; name: string }) => {
    setSelectedWholesalerForSales(wholesaler)
    setIsSalesHistoryModalOpen(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Wholesalers</h3>
        <Button onClick={() => setIsAddModalOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Wholesaler
        </Button>
      </div>

      {wholesalers.length > 0 ? (
        <div className="space-y-3">
          {wholesalers.map((wholesaler) => (
            <div
              key={wholesaler.id}
              className={`flex items-center justify-between p-4 border rounded-md cursor-pointer hover:bg-muted/50 ${
                activeWholesalerId === wholesaler.id ? "bg-muted" : ""
              }`}
              onClick={() => onWholesalerSelect(wholesaler.id)}
            >
              <div className="flex items-center gap-3">
                <div>
                  <div className="font-medium">{wholesaler.name}</div>
                  <div className="text-xs text-muted-foreground">ID: {wholesaler.id}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={wholesaler.itemCount > 0 ? "default" : "secondary"} className="mr-2">
                  {wholesaler.itemCount > 0 ? `${wholesaler.itemCount} items` : "No items"}
                </Badge>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-blue-600"
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingWholesaler({ id: wholesaler.id, name: wholesaler.name })
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-red-600"
                  onClick={(e) => {
                    e.stopPropagation()
                    confirmDelete(wholesaler.id)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-6 text-center">
            <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
            <h3 className="text-lg font-medium mb-1">No Wholesalers</h3>
            <p className="text-sm text-muted-foreground mb-4">
              You haven't added any wholesalers yet. Add your first wholesaler to get started.
            </p>
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Wholesaler
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <AddWholesalerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleAddSuccess}
      />

      {editingWholesaler && (
        <EditWholesalerModal
          isOpen={!!editingWholesaler}
          onClose={() => setEditingWholesaler(null)}
          onSuccess={handleEditSuccess}
          wholesaler={editingWholesaler}
        />
      )}

      {selectedWholesalerForSales && (
        <WholesalerSalesHistoryModal
          isOpen={isSalesHistoryModalOpen}
          onClose={() => {
            setIsSalesHistoryModalOpen(false)
            setSelectedWholesalerForSales(null)
          }}
          fetchSales={() => getSalesByWholesaler(selectedWholesalerForSales.id)}
          wholesalerName={selectedWholesalerForSales.name}
        />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the wholesaler from your system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

