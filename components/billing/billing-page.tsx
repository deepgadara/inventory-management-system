"use client"

import { useState, useEffect, useRef } from "react"
import { Search, Plus, Trash2, RefreshCcw, ArrowRight, IndianRupee, Calculator } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { saveBill, type BillItem, type Bill } from "@/app/actions/billing-actions"
import type { Item } from "@/app/actions/inventory-actions"
import BillSuccessModal from "./bill-success-modal"

interface BillingPageProps {
  initialItems: (Item & { wholesalerName: string })[]
}

export default function BillingPage({ initialItems }: BillingPageProps) {
  const { toast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")
  const [quantity, setQuantity] = useState("")
  const [customPrice, setCustomPrice] = useState<number | undefined>()
  const [currentBill, setCurrentBill] = useState<BillItem[]>([])
  const [billTotal, setBillTotal] = useState(0)
  const [amountReceived, setAmountReceived] = useState<number | undefined>()
  const [changeToReturn, setChangeToReturn] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [savedBillId, setSavedBillId] = useState<number | undefined>()
  const [selectedItemIndex, setSelectedItemIndex] = useState(0)
  const [selectedItem, setSelectedItem] = useState<(Item & { wholesalerName: string }) | null>(null)
  const [showPaymentCalculator, setShowPaymentCalculator] = useState(true)
  const [showSearchResults, setShowSearchResults] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const quantityInputRef = useRef<HTMLInputElement>(null)
  const amountReceivedInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Filter items based on search query
  const filteredItems = searchQuery && !selectedItem
    ? initialItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()) && item.stock > 0)
    : []

  // Calculate bill total whenever items change
  useEffect(() => {
    const total = currentBill.reduce((sum, item) => sum + item.total, 0)
    setBillTotal(total)
  }, [currentBill])

  // Calculate change to return
  useEffect(() => {
    if (amountReceived !== undefined && amountReceived >= billTotal) {
      setChangeToReturn(amountReceived - billTotal)
    } else {
      setChangeToReturn(0)
    }
  }, [amountReceived, billTotal])

  // Reset selected index when search query changes
  useEffect(() => {
    setSelectedItemIndex(0)
  }, [searchQuery])

  // Reset custom price when item changes
  useEffect(() => {
    if (selectedItem) {
      setCustomPrice(selectedItem.salePrice)
    } else {
      setCustomPrice(undefined)
    }
  }, [selectedItem])

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filteredItems.length === 0) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setSelectedItemIndex((prev) => (prev + 1) % filteredItems.length)
        break
      case "ArrowUp":
        e.preventDefault()
        setSelectedItemIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
        break
      case "Enter":
        e.preventDefault()
        if (filteredItems[selectedItemIndex]) {
          handleItemSelect(selectedItemIndex)
        }
        break
    }
  }

  // Handle item selection
  const handleItemSelect = (index: number) => {
    const item = filteredItems[index]
    if (!item) return

    setSelectedItemIndex(index)
    setSelectedItem(item)
    setSearchQuery(item.name) // Keep the item name in search box
    // Focus quantity input
    if (quantityInputRef.current) {
      quantityInputRef.current.focus()
    }
  }

  // Handle adding item to bill with custom price
  const handleAddItem = () => {
    if (!selectedItem || typeof selectedItem.id !== 'number') {
      toast({
        title: "No item selected",
        description: "Please search and select an item first.",
        variant: "destructive",
        duration: 3000,
        className: "bg-red-50 border-red-200",
      })
      return
    }

    // Convert quantity to number and validate
    const quantityNum = Number(quantity)
    if (isNaN(quantityNum) || quantityNum <= 0) {
      toast({
        title: "Invalid quantity",
        description: "Please enter a valid quantity.",
        variant: "destructive",
        duration: 3000,
        className: "bg-red-50 border-red-200",
      })
      return
    }

    // Use custom price if set, otherwise use default sale price
    const priceToUse = customPrice ?? selectedItem.salePrice

    // Check if item is already in the bill
    const existingItemIndex = currentBill.findIndex((billItem) => billItem.id === selectedItem.id)

    if (existingItemIndex >= 0) {
      // Update quantity of existing item
      const updatedBill = [...currentBill]
      const newQuantity = updatedBill[existingItemIndex].quantity + quantityNum

      // Check if we have enough stock
      if (newQuantity > selectedItem.stock) {
        toast({
          title: "Not enough stock",
          description: `Only ${selectedItem.stock} units available.`,
          variant: "destructive",
          duration: 3000,
          className: "bg-red-50 border-red-200",
        })
        return
      }

      updatedBill[existingItemIndex] = {
        ...updatedBill[existingItemIndex],
        quantity: newQuantity,
        price: priceToUse,
        total: newQuantity * priceToUse,
      }

      setCurrentBill(updatedBill)
      toast({
        title: "Item updated",
        description: `${selectedItem.name} quantity updated to ${newQuantity}`,
        duration: 2000,
        className: "bg-green-50 border-green-200",
      })
    } else {
      // Check if we have enough stock
      if (quantityNum > selectedItem.stock) {
        toast({
          title: "Not enough stock",
          description: `Only ${selectedItem.stock} units available.`,
          variant: "destructive",
          duration: 3000,
          className: "bg-red-50 border-red-200",
        })
        return
      }

      // Add new item to bill
      const newBillItem: BillItem = {
        id: selectedItem.id,
        name: selectedItem.name,
        quantity: quantityNum,
        price: priceToUse,
        total: quantityNum * priceToUse,
        wholesalerId: selectedItem.wholesalerId,
        wholesalerName: selectedItem.wholesalerName,
      }

      setCurrentBill([...currentBill, newBillItem])
      toast({
        title: "Item added",
        description: `${quantityNum} x ${selectedItem.name} added to bill`,
        duration: 2000,
        className: "bg-green-50 border-green-200",
      })
    }

    // Reset states
    setQuantity("")
    setCustomPrice(undefined)
    setSelectedItem(null)
    setSearchQuery("")

    // Focus back on search input
    if (searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }

  // Handle removing item from bill
  const handleRemoveItem = (index: number) => {
    const itemToRemove = currentBill[index]
    const updatedBill = [...currentBill]
    updatedBill.splice(index, 1)
    setCurrentBill(updatedBill)
    toast({
      title: "Item removed",
      description: `${itemToRemove.name} removed from bill`,
      duration: 2000,
      className: "bg-yellow-50 border-yellow-200",
    })
  }

  // Handle clearing the bill
  const handleClearBill = () => {
    setCurrentBill([])
    setBillTotal(0)
    setAmountReceived(undefined)
    setChangeToReturn(0)
  }

  // Handle saving the bill
  const handleSaveBill = async () => {
    if (currentBill.length === 0) {
      toast({
        title: "Empty Bill",
        description: "Please add items to the bill before saving.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    try {
      const bill: Bill = {
        items: currentBill.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          wholesalerId: item.wholesalerId,
          wholesalerName: item.wholesalerName
        })),
        total: billTotal,
        amountReceived: amountReceived || billTotal, // If no amount entered, use bill total
        change: amountReceived ? (amountReceived - billTotal) : 0, // Calculate change only if amount received
      }

      const result = await saveBill(bill)

      if (result.success) {
        toast({
          title: "Success",
          description: "Bill saved successfully.",
        })
        setSavedBillId(result.billId)
        setShowSuccessModal(true)
        handleClearBill()
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to save bill.",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      console.error("Failed to save bill:", error)
      toast({
        title: "Error",
        description: error.message || "Failed to save bill.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Item Search and Add */}
      <div className="flex gap-2">
        <div className="relative flex-1" ref={searchContainerRef}>
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Search for items..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setSelectedItem(null) // Clear selected item when search changes
              setShowSearchResults(true) // Show results when typing
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSearchResults(true)}
          />
          {searchQuery && filteredItems.length > 0 && showSearchResults && (
            <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
              {filteredItems.map((item, index) => (
                <div
                  key={item.id}
                  className={`px-4 py-2 hover:bg-muted cursor-pointer flex justify-between items-center ${
                    index === selectedItemIndex ? "bg-muted" : ""
                  }`}
                  onClick={() => handleItemSelect(index)}
                  ref={(el) => {
                    if (index === selectedItemIndex && el) {
                      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
                    }
                  }}
                >
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.wholesalerName} • Stock: {item.stock}
                    </div>
                  </div>
                  <div className="text-sm font-medium">₹{item.salePrice}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Input
          ref={quantityInputRef}
          type="number"
          min="1"
          className="w-24"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAddItem()
            }
          }}
        />
        <div className="relative w-32">
          <IndianRupee className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="number"
            min="0"
            step="0.01"
            className="pl-8"
            value={customPrice ?? ''}
            onChange={(e) => setCustomPrice(Number(e.target.value))}
            placeholder="Price"
          />
        </div>
        <Button
          onClick={handleAddItem}
          disabled={!selectedItem}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      {/* Current Bill */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-lg font-semibold">Current Bill</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearBill}
            className="text-red-500 hover:text-red-700 hover:bg-red-50"
          >
            <RefreshCcw className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>

        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentBill.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div>
                      <div>{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.wholesalerName}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">₹{item.price}</TableCell>
                  <TableCell className="text-right">₹{item.total}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveItem(index)}
                      className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {currentBill.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No items in bill
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow className="border-t-2 font-bold">
                  <TableCell colSpan={3} className="text-right">
                    Grand Total
                  </TableCell>
                  <TableCell className="text-right">
                    ₹{billTotal.toFixed(2)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Save Bill Button */}
      <div className="mt-4">
        <Button 
          className="w-full" 
          onClick={handleSaveBill} 
          disabled={isSaving || currentBill.length === 0}
        >
          {isSaving ? (
            "Saving..."
          ) : (
            <>
              <ArrowRight className="h-4 w-4 mr-2" />
              Save Bill
            </>
          )}
        </Button>
      </div>

      {/* Payment Calculator */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Calculator</CardTitle>
          <CardDescription>Calculate change to return to customer</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-1.5 block">
                Bill Amount
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={billTotal}
                  readOnly
                  className="pl-8 bg-muted"
                />
              </div>
            </div>
            
            <ArrowRight className="h-5 w-5 text-muted-foreground mt-7" />
            
            <div className="flex-1">
              <label className="text-sm font-medium mb-1.5 block">
                Amount Received
              </label>
              <div className="relative">
                <IndianRupee className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={amountReceivedInputRef}
                  type="number"
                  min={billTotal}
                  step="0.01"
                  className="pl-8"
                  value={amountReceived || ""}
                  onChange={(e) => setAmountReceived(Number(e.target.value))}
                  placeholder="Enter amount"
                />
              </div>
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Change to Return</span>
              <span className="text-xl font-semibold ml-auto">₹ {changeToReturn.toFixed(2)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Success Modal */}
      <BillSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        billId={savedBillId}
      />
    </div>
  )
}

