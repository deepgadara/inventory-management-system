"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Pencil, Trash2, Package, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { deleteWholesaler } from "@/app/actions/wholesaler-actions"
import AddWholesalerModal from "./add-wholesaler-modal"
import EditWholesalerModal from "./edit-wholesaler-modal"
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

interface WholesalersPageProps {
  initialWholesalers: {
    id: number
    name: string
    itemCount: number
  }[]
}

export default function WholesalersPage({ initialWholesalers }: WholesalersPageProps) {
  const { toast } = useToast()
  const [wholesalers, setWholesalers] = useState(initialWholesalers)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingWholesaler, setEditingWholesaler] = useState<{ id: number; name: string } | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [wholesalerToDelete, setWholesalerToDelete] = useState<number | null>(null)

  // Filter wholesalers based on search query
  const filteredWholesalers = searchQuery
    ? wholesalers.filter((w) => w.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : wholesalers

  const handleAddSuccess = (newWholesaler: { id: number; name: string; itemCount: number }) => {
    setWholesalers([...wholesalers, newWholesaler])
    setIsAddModalOpen(false)
    toast({
      title: "Wholesaler Added",
      description: "The wholesaler has been added successfully.",
    })
  }

  const handleEditSuccess = (updatedWholesaler: { id: number; name: string }) => {
    setWholesalers(wholesalers.map((w) => (w.id === updatedWholesaler.id ? { ...w, name: updatedWholesaler.name } : w)))
    setEditingWholesaler(null)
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
          setWholesalers(wholesalers.filter((w) => w.id !== wholesalerToDelete))
          toast({
            title: "Wholesaler Deleted",
            description: "The wholesaler has been deleted successfully.",
          })
        } else {
          toast({
            title: "Error",
            description: result.error || "Failed to delete the wholesaler.",
            variant: "destructive",
          })
        }
      } catch (error) {
        console.error("Failed to delete wholesaler:", error)
        toast({
          title: "Error",
          description: "Failed to delete the wholesaler.",
          variant: "destructive",
        })
      }
    }

    setIsDeleteDialogOpen(false)
    setWholesalerToDelete(null)
  }

  return (
    <div className="space-y-6">
      {/* Secondary Navigation */}
      <div className="flex border-b">
        <Link href="/inventory" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          Inventory
        </Link>
        <Link href="/inventory/wholesalers" className="px-4 py-2 text-sm font-medium bg-muted">
          Wholesalers
        </Link>
      </div>

      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Manage Wholesalers</h2>
          <p className="text-sm text-muted-foreground">Add, edit, or remove wholesalers</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Wholesaler
        </Button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search wholesalers..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline" className="sm:w-auto w-full">
          <Filter className="h-4 w-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Wholesaler List */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Wholesaler List</h3>
          <Badge variant="outline" className="text-xs">
            {filteredWholesalers.length} wholesalers
          </Badge>
        </div>

        {filteredWholesalers.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWholesalers.map((wholesaler) => (
              <Card key={wholesaler.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-lg truncate">{wholesaler.name}</h4>
                      <Badge variant={wholesaler.itemCount > 0 ? "default" : "secondary"} className="ml-2">
                        {wholesaler.itemCount > 0 ? `${wholesaler.itemCount} items` : "No items"}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">ID: {wholesaler.id}</p>

                    <div className="flex items-center text-sm">
                      <Package className="h-4 w-4 mr-1.5 text-muted-foreground" />
                      <span>
                        {wholesaler.itemCount > 0
                          ? `Managing ${wholesaler.itemCount} inventory items`
                          : "No inventory items yet"}
                      </span>
                    </div>
                  </div>

                  <div className="border-t flex divide-x">
                    <Button
                      variant="ghost"
                      className="flex-1 rounded-none h-12 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                      onClick={() => setEditingWholesaler({ id: wholesaler.id, name: wholesaler.name })}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="flex-1 rounded-none h-12 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => confirmDelete(wholesaler.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-muted/40">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-3 mb-4">
                <Package className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No wholesalers found</h3>
              <p className="text-sm text-muted-foreground mb-4 max-w-md">
                {searchQuery
                  ? "No wholesalers match your search criteria. Try a different search term."
                  : "You haven't added any wholesalers yet. Add your first wholesaler to get started."}
              </p>
              {searchQuery ? (
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              ) : (
                <Button onClick={() => setIsAddModalOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Wholesaler
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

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

