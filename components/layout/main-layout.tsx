"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Store, Home, Receipt, BarChart3, Menu, User } from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  active?: boolean
}

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navItems: NavItem[] = [
    {
      href: "/",
      label: "Home",
      icon: <Home className="h-4 w-4 mr-2" />,
      active: pathname === "/",
    },
    {
      href: "/billing",
      label: "Billing",
      icon: <Receipt className="h-4 w-4 mr-2" />,
      active: pathname === "/billing",
    },
    {
      href: "/inventory",
      label: "Inventory",
      icon: <Store className="h-4 w-4 mr-2" />,
      active: pathname.includes("/inventory"),
    },
    {
      href: "/reports",
      label: "Reports",
      icon: <BarChart3 className="h-4 w-4 mr-2" />,
      active: pathname === "/reports",
    },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link 
            href="/" 
            className="flex items-center gap-2 transition-colors hover:text-primary"
          >
            <div className="bg-primary/10 p-2 rounded-lg">
              <Store className="h-5 w-5 text-primary" />
            </div>
            <span className="font-semibold text-lg">Lala Selection</span>
          </Link>
          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`hidden md:flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  item.active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}

