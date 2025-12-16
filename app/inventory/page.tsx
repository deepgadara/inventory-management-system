import InventoryDashboard from "@/components/inventory/inventory-dashboard"
import { getWholesalers } from "@/app/actions/inventory-actions"

export default async function InventoryPage() {
  const wholesalers = await getWholesalers()

  return <InventoryDashboard initialWholesalers={wholesalers} />
}

