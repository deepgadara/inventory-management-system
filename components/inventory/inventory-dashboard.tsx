"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, History, BarChart2, Users, Plus, Pencil, Trash2, Store } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import AddItemModal from "./add-item-modal"
import SalesHistoryModal from "./sales-history-modal"
import ViewSalesModal from "./view-sales-modal"
import FlexibleWholesalerTabs from "./flexible-wholesaler-tabs"
import {
  getItemsByWholesaler,
  deleteItem,
  getWholesalers,
  type Wholesaler,
  type Item,
  type SaleRecord,
} from "@/app/actions/inventory-actions"
import { getAllSales, getSalesByWholesaler } from "@/app/actions/sales-actions"
import { getWholesalersWithItemCounts } from "@/app/actions/wholesaler-actions"
import { useToast } from "@/hooks/use-toast"
import EditItemModal from "./edit-item-modal"
import WholesalerSalesHistoryModal from "./wholesaler-sales-history-modal"
import { useSearchParams, useRouter } from "next/navigation"

interface InventoryDashboardProps {
  initialWholesalers: Wholesaler[]
}

export default function InventoryDashboard({ initialWholesalers }: InventoryDashboardProps) {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [wholesalers, setWholesalers] = useState<Wholesaler[]>(initialWholesalers)
  const [wholesalersWithCounts, setWholesalersWithCounts] = useState<any[]>([])
  const [activeWholesaler, setActiveWholesaler] = useState<Wholesaler | null>(
    initialWholesalers.length > 0 ? initialWholesalers[0] : null,
  )
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false)
  const [isSalesHistoryModalOpen, setIsSalesHistoryModalOpen] = useState(false)
  const [isViewSalesModalOpen, setIsViewSalesModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [isWholesalerSalesHistoryModalOpen, setIsWholesalerSalesHistoryModalOpen] = useState(false)

  // Summary stats
  const [totalStockValue, setTotalStockValue] = useState(0)
  const [potentialProfit, setPotentialProfit] = useState(0)
  const [totalItems, setTotalItems] = useState(0)

  useEffect(() => {
    // Check if there's a wholesaler in the URL
    const wholesalerId = searchParams.get("wholesaler")
    if (wholesalerId) {
      const selected = wholesalers.find((w) => w.id.toString() === wholesalerId)
      if (selected) {
        setActiveWholesaler(selected)
      }
    }

    loadWholesalersWithCounts()
  }, [searchParams, wholesalers])

  useEffect(() => {
    if (activeWholesaler) {
      loadItems(activeWholesaler.id)
    }
  }, [activeWholesaler])

  const loadWholesalersWithCounts = async () => {
    try {
      const data = await getWholesalersWithItemCounts()
      setWholesalersWithCounts(data)

      // Load items for each wholesaler (limited to 3 for preview)
      const enhancedData = await Promise.all(
        data.map(async (w) => {
          if (w.itemCount > 0) {
            const items = await getItemsByWholesaler(w.id)
            return {
              ...w,
              items: items.slice(0, 3), // Only get first 3 items for preview
            }
          }
          return w
        }),
      )

      setWholesalersWithCounts(enhancedData)
    } catch (error) {
      console.error("Failed to load wholesalers with counts:", error)
    }
  }

  const loadItems = async (wholesalerId: number) => {
    setLoading(true)
    try {
      const data = await getItemsByWholesaler(wholesalerId)
      setItems(data)

      // Calculate summary stats
      const stockValue = data.reduce((sum, item) => sum + item.wholesalePrice * item.stock, 0)
      const profit = data.reduce((sum, item) => sum + (item.salePrice - item.wholesalePrice) * item.stock, 0)
      const itemCount = data.reduce((sum, item) => sum + item.stock, 0)

      setTotalStockValue(stockValue)
      setPotentialProfit(profit)
      setTotalItems(itemCount)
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

  const handleWholesalerSelect = (wholesalerId: number) => {
    const selected = wholesalers.find((w) => w.id === wholesalerId)
    if (selected) {
      setActiveWholesaler(selected)
      // Update URL without full page reload
      router.push(`/inventory?wholesaler=${wholesalerId}`, { scroll: false })
    }
  }

  const refreshData = async () => {
    const updatedWholesalers = await getWholesalers()
    setWholesalers(updatedWholesalers)
    await loadWholesalersWithCounts()

    if (activeWholesaler) {
      loadItems(activeWholesaler.id)
    }
  }

  const handleAddItemSuccess = () => {
    if (activeWholesaler) {
      loadItems(activeWholesaler.id)
      loadWholesalersWithCounts()
    }
    setIsAddItemModalOpen(false)
    toast({
      title: "Item Added",
      description: "The item has been added successfully.",
    })
  }

  const handleEditSuccess = (updatedItem: Item) => {
    setItems(items.map((item) => (item.id === updatedItem.id ? updatedItem : item)))
    if (activeWholesaler) {
      loadItems(activeWholesaler.id)
    }
    setEditingItem(null)
    toast({
      title: "Item Updated",
      description: "The item has been updated successfully.",
    })
  }

  const handleDeleteItem = async (itemId: number) => {
    try {
      const result = await deleteItem(itemId)
      if (result.success) {
        setItems(items.filter((item) => item.id !== itemId))
        if (activeWholesaler) {
          loadItems(activeWholesaler.id)
          loadWholesalersWithCounts()
        }
        toast({
          title: "Item Deleted",
          description: "The item has been deleted successfully.",
        })
      } else {
        toast({
          title: "Cannot Delete Item",
          description: result.error || "Failed to delete the item.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Failed to delete item:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete the item.",
        variant: "destructive",
      })
    }
  }

  const filteredItems = searchQuery
    ? items.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : items

  return (
    <div className="space-y-6">
      {/* Secondary Navigation */}
      <div className="flex border-b">
        <Link href="/inventory" className="px-4 py-2 text-sm font-medium bg-muted">
          Inventory
        </Link>
        <Link
          href="/inventory/wholesalers"
          className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          Wholesalers
        </Link>
      </div>

      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Inventory Management</h2>
          <p className="text-sm text-muted-foreground">Manage your inventory by wholesaler</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search items..."
              className="pl-8 w-full md:w-[240px]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setIsSalesHistoryModalOpen(true)}>
            <History className="h-4 w-4 mr-2" />
            Sales History
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsViewSalesModalOpen(true)}>
            <BarChart2 className="h-4 w-4 mr-2" />
            View Sales
          </Button>
          <Button size="sm" onClick={() => setIsAddItemModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Total Stock Value</div>
              <Store className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold">₹{totalStockValue.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Wholesale value of current inventory</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Potential Profit</div>
              <BarChart2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold">₹{potentialProfit.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">If all items are sold at sale price</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Total Items</div>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2">
              <div className="text-2xl font-bold">{totalItems}</div>
              <div className="text-xs text-muted-foreground">Total number of items in stock</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Flexible Wholesaler Tabs - Left Side */}
        <div className="lg:col-span-1">
          <FlexibleWholesalerTabs
            wholesalers={wholesalersWithCounts}
            onWholesalerSelect={handleWholesalerSelect}
            activeWholesalerId={activeWholesaler?.id}
            onRefreshData={refreshData}
          />
        </div>

        {/* Inventory Items - Right Side */}
        <div className="lg:col-span-2">
          {activeWholesaler && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">{activeWholesaler.name}'s Inventory</h3>

              {loading ? (
                <div className="flex justify-center p-8">Loading inventory items...</div>
              ) : filteredItems.length > 0 ? (
                <div className="border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item Name</TableHead>
                        <TableHead className="text-right">Stock</TableHead>
                        <TableHead className="text-right">Wholesale Price (₹)</TableHead>
                        <TableHead className="text-right">Sale Price (₹)</TableHead>
                        <TableHead className="text-right">Profit (₹)</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredItems.map((item) => {
                        const profit = item.salePrice - item.wholesalePrice

                        return (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell className="text-right">{item.stock}</TableCell>
                            <TableCell className="text-right">{item.wholesalePrice}</TableCell>
                            <TableCell className="text-right">{item.salePrice}</TableCell>
                            <TableCell className="text-right text-green-600">{profit.toFixed(2)}</TableCell>
                            <TableCell>
                              <div className="flex justify-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setEditingItem(item)}
                                  className="h-8 w-8 text-blue-500"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDeleteItem(item.id!)}
                                  className="h-8 w-8 text-red-500"
                                >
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
                  <p className="text-muted-foreground mb-4">
                    {searchQuery ? "No items match your search." : "No items found for this wholesaler."}
                  </p>
                  {searchQuery ? (
                    <Button variant="outline" onClick={() => setSearchQuery("")}>
                      Clear Search
                    </Button>
                  ) : (
                    <Button onClick={() => setIsAddItemModalOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Item
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {activeWholesaler && (
        <AddItemModal
          isOpen={isAddItemModalOpen}
          onClose={() => setIsAddItemModalOpen(false)}
          onSuccess={handleAddItemSuccess}
          wholesaler={activeWholesaler}
        />
      )}

      <SalesHistoryModal
        isOpen={isSalesHistoryModalOpen}
        onClose={() => setIsSalesHistoryModalOpen(false)}
        fetchSales={getAllSales}
      />

      {activeWholesaler && (
        <ViewSalesModal
          isOpen={isViewSalesModalOpen}
          onClose={() => setIsViewSalesModalOpen(false)}
          fetchSales={() => getSalesByWholesaler(activeWholesaler.id)}
          wholesalerName={activeWholesaler.name}
        />
      )}

      {editingItem && (
        <EditItemModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          onSuccess={handleEditSuccess}
          item={editingItem}
        />
      )}

      {activeWholesaler && (
        <WholesalerSalesHistoryModal
          isOpen={isWholesalerSalesHistoryModalOpen}
          onClose={() => setIsWholesalerSalesHistoryModalOpen(false)}
          fetchSales={() => getSalesByWholesaler(activeWholesaler.id)}
          wholesalerName={activeWholesaler.name}
        />
      )}
    </div>
  )
}

