"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingCart, Package, BarChart2, TrendingUp, DollarSign, Users } from "lucide-react"
import { getRecentBills } from "@/app/actions/billing-actions"
import { getWholesalers, getItemsByWholesaler } from "@/app/actions/inventory-actions"

export default function Dashboard() {
  const [totalSales, setTotalSales] = useState(0)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalItems, setTotalItems] = useState(0)
  const [totalWholesalers, setTotalWholesalers] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true)
      try {
        // Get recent bills
        const bills = await getRecentBills(100) // Get last 100 bills
        setTotalSales(bills.length)
        setTotalRevenue(bills.reduce((sum, bill) => sum + bill.total, 0))

        // Get wholesalers
        const wholesalers = await getWholesalers()
        setTotalWholesalers(wholesalers.length)

        // Get total items
        let itemCount = 0
        for (const wholesaler of wholesalers) {
          const items = await getItemsByWholesaler(wholesaler.id)
          itemCount += items.reduce((sum, item) => sum + item.stock, 0)
        }
        setTotalItems(itemCount)
      } catch (error) {
        console.error("Failed to load dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : totalSales}</div>
            <p className="text-xs text-muted-foreground">Total number of sales transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{loading ? "..." : totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total revenue from all sales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : totalItems}</div>
            <p className="text-xs text-muted-foreground">Total items in inventory</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and actions</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link href="/billing" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <ShoppingCart className="h-4 w-4 mr-2 text-primary" />
              <span>Create New Bill</span>
            </Link>
            <Link href="/inventory" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <Package className="h-4 w-4 mr-2 text-primary" />
              <span>Manage Inventory</span>
            </Link>
            <Link href="/reports" className="flex items-center p-2 rounded-md hover:bg-muted transition-colors">
              <BarChart2 className="h-4 w-4 mr-2 text-primary" />
              <span>View Reports</span>
            </Link>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle>System Overview</CardTitle>
            <CardDescription>Current system status and statistics</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-full">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">Wholesalers</div>
                <div className="text-xl font-bold">{loading ? "..." : totalWholesalers}</div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-2 rounded-full">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-medium">System Status</div>
                <div className="text-xl font-bold">Active</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

