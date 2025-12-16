"use client"

import { useState, useEffect } from "react"
import { Printer, Copy, Download } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import type { Wholesaler } from "@/app/actions/inventory-actions"
import { getDailySalesReport, getWeekendSalesReport } from "@/app/actions/report-actions"
import { formatDate, getDateRangeForPeriod } from "@/app/utils/date-utils"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { CalendarIcon } from "lucide-react"
import PrintTable from "./print-table"

interface ReportsPageProps {
  initialWholesalers: Wholesaler[]
}

export default function ReportsPage({ initialWholesalers }: ReportsPageProps) {
  const [reportType, setReportType] = useState<"daily" | "weekend" | "simplified">("daily")
  const [wholesalerFilter, setWholesalerFilter] = useState("all")
  const [reportData, setReportData] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [date, setDate] = useState<Date>(new Date())
  const [autoExportEnabled, setAutoExportEnabled] = useState(false)

  // Load report data when filters change
  useEffect(() => {
    const loadReportData = async () => {
      setLoading(true)
      try {
        let data
        if (reportType === "daily") {
          const startDate = formatDate(date)
          data = await getDailySalesReport(
            startDate,
            wholesalerFilter !== "all" ? parseInt(wholesalerFilter) : undefined
          )
        } else {
          const { startDate, endDate } = getDateRangeForPeriod("thisweek")
          data = await getWeekendSalesReport(
            startDate,
            endDate,
            wholesalerFilter !== "all" ? parseInt(wholesalerFilter) : undefined
          )
        }
        setReportData(data)
      } catch (error) {
        console.error("Failed to load report data:", error)
      } finally {
        setLoading(false)
      }
    }

    loadReportData()
  }, [wholesalerFilter, date, reportType])

  // Check for auto-export at 23:00
  useEffect(() => {
    if (!autoExportEnabled || reportType !== "daily") return;

    const checkTimeAndExport = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      
      // Check if it's 23:00 (11 PM)
      if (hours === 23 && minutes === 0) {
        exportToCSV();
      }
    };

    // Check immediately
    checkTimeAndExport();
    
    // Set up interval to check every minute
    const interval = setInterval(checkTimeAndExport, 60000);
    
    return () => clearInterval(interval);
  }, [autoExportEnabled, reportData, reportType]);

  const handlePrint = () => {
    window.print()
  }

  const handleCopyToClipboard = () => {
    if (!reportData || !reportData.items) return;

    const headers = ["Item Name", "Quantity", "Remaining Stock", "Wholesale Price (₹)", "Total (₹)"];
    let rows: string[] = [];
    
    // Add headers
    rows.push(headers.join("\t"));

    // Add data rows
    reportData.items.forEach((item: any) => {
      const row = [
        item.itemName,
        item.quantity,
        item.remainingStock || "N/A",
        item.wholesalePrice,
        (item.wholesalePrice * item.quantity).toFixed(2)
      ];
      rows.push(row.join("\t"));
    });

    // Add total
    const grandTotal = reportData.items
      .reduce((sum: number, item: any) => sum + (item.wholesalePrice * item.quantity), 0)
      .toFixed(2);
    rows.push([
      "Grand Total",
      "",
      "",
      "",
      grandTotal
    ].join("\t"));

    // Copy to clipboard
    navigator.clipboard.writeText(rows.join("\n"));
  };

  const exportToCSV = () => {
    if (!reportData || !reportData.items) return;
    
    // Create CSV content
    const headers = ["Item Name", "Quantity", "Remaining Stock", "Wholesale Price (₹)", "Total (₹)"];
    let csvContent = headers.join(",") + "\n";
    
    // Add data rows
    reportData.items.forEach((item: any) => {
      const row = [
        `"${item.itemName}"`,
        item.quantity,
        item.remainingStock || "N/A",
        item.wholesalePrice,
        (item.wholesalePrice * item.quantity).toFixed(2)
      ];
      csvContent += row.join(",") + "\n";
    });
    
    // Add total
    const grandTotal = reportData.items
      .reduce((sum: number, item: any) => sum + (item.wholesalePrice * item.quantity), 0)
      .toFixed(2);
    csvContent += `"Grand Total","","","",${grandTotal}\n`;
    
    // Create a Blob with the CSV content
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    
    // Create a download link
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    // Set the file name with the current date
    const fileName = `daily_sales_report_${formatDate(date)}.csv`;
    
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = "hidden";
    
    // Append to the document and trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const ReportCard = ({ title, description }: { title: string; description: string }) => (
    <Card className="no-print">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex gap-2">
            {reportType === "daily" && (
              <>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-[240px] justify-start text-left font-normal",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => newDate && setDate(newDate)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <Button 
                  variant="outline" 
                  onClick={() => setAutoExportEnabled(!autoExportEnabled)}
                  className={autoExportEnabled ? "bg-primary/10" : ""}
                >
                  {autoExportEnabled ? "Auto-Export Enabled" : "Enable Auto-Export"}
                </Button>
              </>
            )}
            <Select defaultValue={wholesalerFilter} onValueChange={setWholesalerFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select wholesaler" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Wholesalers</SelectItem>
                {initialWholesalers.map((wholesaler) => (
                  <SelectItem key={wholesaler.id} value={wholesaler.id.toString()}>
                    {wholesaler.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={handlePrint}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" onClick={handleCopyToClipboard}>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </Button>
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="mr-2 h-4 w-4" />
              CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        ) : reportData ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Remaining Stock</TableHead>
                <TableHead>Wholesale Price (₹)</TableHead>
                <TableHead>Total (₹)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportData.items.map((item: any, index: number) => (
                <TableRow key={index}>
                  <TableCell>{item.itemName}</TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{item.remainingStock || "N/A"}</TableCell>
                  <TableCell>{item.wholesalePrice}</TableCell>
                  <TableCell>{(item.wholesalePrice * item.quantity).toFixed(2)}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={4} className="font-bold">Grand Total</TableCell>
                <TableCell className="font-bold">
                  {reportData.items
                    .reduce((sum: number, item: any) => sum + (item.wholesalePrice * item.quantity), 0)
                    .toFixed(2)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8">No data available</div>
        )}
      </CardContent>
    </Card>
  )

  return (
    <div className="space-y-6">
      <Tabs 
        defaultValue="daily" 
        onValueChange={(value) => {
          if (value === "daily" || value === "weekend" || value === "simplified") {
            setReportType(value);
          }
        }} 
        className="w-full no-print"
      >
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekend">Weekend</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="mt-6">
          <ReportCard 
            title="Daily Sales Report"
            description={`Sales data for ${format(date, "PP")}`}
          />
        </TabsContent>

        <TabsContent value="weekend" className="mt-6">
          <div className="mb-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Sales Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{reportData ? reportData.items
                    .reduce((sum: number, item: any) => sum + (item.wholesalePrice * item.quantity), 0)
                    .toFixed(2) : "0.00"}
                </div>
              </CardContent>
            </Card>
          </div>
          <ReportCard 
            title="Weekend Sales Report"
            description={`Sales data from Monday to Sunday of current week (${format(new Date(new Date().setDate(new Date().getDate() - new Date().getDay() + 1)), "PP")} to ${format(new Date(new Date().setDate(new Date().getDate() - new Date().getDay() + 7)), "PP")})`}
          />
        </TabsContent>
      </Tabs>

      {/* Add PrintTable component */}
      {reportData && (
        <PrintTable 
          data={reportData} 
          type={reportType} 
        />
      )}
    </div>
  )
}

