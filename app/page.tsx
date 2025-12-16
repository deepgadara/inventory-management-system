import Link from "next/link"
import { Store, ShoppingCart, Package, BarChart2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import MainLayout from "@/components/layout/main-layout"

export default function HomePage() {
  return (
    <MainLayout>
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] py-12 px-4">
        <div className="text-center space-y-6 max-w-3xl">
          <div className="flex justify-center">
            <div className="bg-primary/10 p-4 rounded-full">
              <Store className="h-12 w-12 text-primary" />
            </div>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Lala Selection</h1>

          <p className="text-lg text-muted-foreground">
            Comprehensive inventory management, billing, and reporting for your retail business
          </p>

          <div className="grid gap-6 md:grid-cols-3 pt-6">
            {/* Billing Card */}
            <Link href="/billing" className="group">
              <div className="bg-white border rounded-lg p-6 flex flex-col items-center text-center transition-all hover:shadow-md hover:border-primary/20">
                <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Billing System</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Create and manage sales transactions with an easy-to-use interface
                </p>
                <Button variant="outline" className="w-full">Go to Billing</Button>
              </div>
            </Link>

            {/* Inventory Card */}
            <Link href="/inventory" className="group">
              <div className="bg-white border rounded-lg p-6 flex flex-col items-center text-center transition-all hover:shadow-md hover:border-primary/20">
                <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Inventory</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Track and manage your inventory items across multiple wholesalers
                </p>
                <Button variant="outline" className="w-full">Go to Inventory</Button>
              </div>
            </Link>

            {/* Reports Card */}
            <Link href="/reports" className="group">
              <div className="bg-white border rounded-lg p-6 flex flex-col items-center text-center transition-all hover:shadow-md hover:border-primary/20">
                <div className="bg-primary/10 p-3 rounded-full mb-4 group-hover:bg-primary/20 transition-colors">
                  <BarChart2 className="h-6 w-6 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">Reports</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Generate detailed sales reports and analytics for your business
                </p>
                <Button variant="outline" className="w-full">Go to Reports</Button>
              </div>
            </Link>
          </div>

          <div className="pt-8">
            <Link href="/inventory">
              <Button className="px-8">Get Started</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

