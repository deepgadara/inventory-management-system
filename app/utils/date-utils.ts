// Helper function to format date as YYYY-MM-DD
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type ReportPeriod = "today" | "yesterday" | "thisweek" | "lastweek" | "last7days" | "last30days" | "custom"

export function getDateRangeForPeriod(period: ReportPeriod): { startDate: string; endDate: string } {
  const today = new Date()
  let startDate = new Date()
  let endDate = new Date()

  switch (period) {
    case "today":
      startDate = today
      endDate = today
      break
    case "yesterday":
      startDate = new Date(today)
      startDate.setDate(today.getDate() - 1)
      endDate = startDate
      break
    case "thisweek":
      // Get Monday of current week
      const monday = new Date(today)
      monday.setDate(today.getDate() - today.getDay() + 1)
      monday.setHours(0, 0, 0, 0)

      // Get Sunday of current week
      const sunday = new Date(today)
      sunday.setDate(today.getDate() - today.getDay() + 7)
      sunday.setHours(23, 59, 59, 999)

      return {
        startDate: formatDate(monday),
        endDate: formatDate(sunday)
      }
    case "last7days":
      startDate = new Date(today)
      startDate.setDate(today.getDate() - 6)
      endDate = today
      break
    case "last30days":
      startDate = new Date(today)
      startDate.setDate(today.getDate() - 29)
      endDate = today
      break
    default:
      startDate = today
      endDate = today
  }

  return {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  }
} 