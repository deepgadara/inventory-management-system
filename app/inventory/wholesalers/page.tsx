import WholesalersPage from "@/components/inventory/wholesalers-page"
import { getWholesalersWithItemCounts } from "@/app/actions/wholesaler-actions"

export default async function WholesalersRoute() {
  const wholesalers = await getWholesalersWithItemCounts()

  return <WholesalersPage initialWholesalers={wholesalers} />
}

