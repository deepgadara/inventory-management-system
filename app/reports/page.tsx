import ReportsPage from "@/components/reports/reports-page"
import { getWholesalers } from "@/app/actions/inventory-actions"

export default async function Reports() {
  const wholesalers = await getWholesalers()

  return <ReportsPage initialWholesalers={wholesalers} />
}

