import type React from "react"
import MainLayout from "@/components/layout/main-layout"

export default function InventoryLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6">
        <h1 className="text-2xl font-semibold text-center mb-6">Inventory Management</h1>
        {children}
      </div>
    </MainLayout>
  )
}

