import BillingPage from "@/components/billing/billing-page"
import { getWholesalers, getItemsByWholesaler } from "@/app/actions/inventory-actions"

export default async function Billing() {
  const wholesalers = await getWholesalers()

  // Get all items from all wholesalers
  let allItems = []
  for (const wholesaler of wholesalers) {
    const items = await getItemsByWholesaler(wholesaler.id)
    allItems = [
      ...allItems,
      ...items.map((item) => ({
        ...item,
        wholesalerName: wholesaler.name,
      })),
    ]
  }

  return <BillingPage initialItems={allItems} />
}

