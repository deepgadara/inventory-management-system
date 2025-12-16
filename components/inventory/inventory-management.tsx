"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { PlusCircle, History, ShoppingCart } from "lucide-react"
import InventoryTable from "./inventory-table"
import AddItemModal from "./add-item-modal"
import SalesHistoryModal from "./sales-history-modal"
import ViewSalesModal from "./view-sales-modal"
import { type Wholesaler } from "@/app/actions/inventory-actions"
import { getAllSales, getSalesByWholesaler } from "@/app/actions/sales-actions"
import { useToast } from "@/hooks/use-toast"

interface InventoryManagementProps {
  initialWholesalers: Wholesaler[]
}

export default function InventoryManagement({ initialWholesalers }: InventoryManagementProps) {
  const { toast } = useToast()
  const [wholesalers] = useState<Wholesaler[]>(initialWholesalers)
  const [activeWholesaler, setActiveWholesaler] = useState<Wholesaler | null>(
    initialWholesalers.length > 0 ? initialWholesalers[0] : null,
  )

  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false)
  const [isSalesHistoryModalOpen, setIsSalesHistoryModalOpen] = useState(false)
  const [isViewSalesModalOpen, setIsViewSalesModalOpen] = useState(false)

  const handleTabChange = (value: string) => {
    const selectedWholesaler = wholesalers.find((w) => w.id.toString() === value)
    if (selectedWholesaler) {
      setActiveWholesaler(selectedWholesaler)
    }
  }

  const handleAddItemSuccess = () => {
    toast({
      title: "Item Added",
      description: "The item has been added successfully.",
    })
    setIsAddItemModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">Manage your inventory items and track sales.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsSalesHistoryModalOpen(true)}>
            <History className="mr-2 h-4 w-4" />
            Sales History
          </Button>
          <Button variant="outline" onClick={() => setIsViewSalesModalOpen(true)}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            View Sales
          </Button>
          <Button onClick={() => setIsAddItemModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>
      </div>

      {wholesalers.length > 0 ? (
        <Tabs defaultValue={wholesalers[0]?.id.toString()} onValueChange={handleTabChange} className="space-y-4">
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6">
            {wholesalers.map((wholesaler) => (
              <TabsTrigger key={wholesaler.id} value={wholesaler.id.toString()}>
                {wholesaler.name}
              </TabsTrigger>
            ))}
          </TabsList>

          {wholesalers.map((wholesaler) => (
            <TabsContent key={wholesaler.id} value={wholesaler.id.toString()}>
              <InventoryTable wholesalerId={wholesaler.id} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 border rounded-lg">
          <p className="text-muted-foreground mb-4">No wholesalers found. Please add wholesalers first.</p>
        </div>
      )}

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
          fetchSales={(startDate, endDate) => getSalesByWholesaler(activeWholesaler.id, startDate, endDate)}
          wholesalerName={activeWholesaler.name}
        />
      )}
    </div>
  )
}

