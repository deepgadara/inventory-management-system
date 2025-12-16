import React from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface PrintTableProps {
  data: any
  type: "daily" | "weekend" | "simplified"
}

export default function PrintTable({ data, type }: PrintTableProps) {
  if (!data || !data.items) return null

  return (
    <>
      {/* Regular view (hidden) */}
      <div className="hidden">
        <style type="text/css" media="print">
          {`
            @page {
              size: auto;
              margin: 15mm 15mm 15mm 15mm;
            }

            /* Hide browser header/footer */
            @page :first {
              margin-top: 0mm;
            }
            
            /* Hide all elements except print content */
            body * {
              visibility: hidden;
            }
            
            /* Show only print content */
            #print-content, #print-content * {
              visibility: visible;
            }
            
            #print-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 0;
              margin: 0;
            }

            /* Table styles */
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
              font-size: 12px;
            }

            th {
              background-color: #f8f9fa !important;
              color: #333;
              font-weight: 600;
              padding: 12px 8px;
              border: 1px solid #dee2e6;
            }

            td {
              padding: 10px 8px;
              border: 1px solid #dee2e6;
            }

            tr:nth-child(even) {
              background-color: #f8f9fa;
            }

            .wholesaler-header {
              background-color: #e9ecef !important;
              font-weight: 600;
              color: #495057;
            }

            .subtotal-row td {
              background-color: #f8f9fa !important;
              font-weight: 600;
              border-top: 2px solid #dee2e6;
            }

            .grand-total-row td {
              background-color: #e9ecef !important;
              font-weight: 700;
              border-top: 2px solid #dee2e6;
              font-size: 13px;
            }

            /* Remove URL and page numbers from footer */
            @page {
              margin-bottom: 0;
            }
            
            @page :footer {
              display: none;
            }
            
            @page :header {
              display: none;
            }
          `}
        </style>
      </div>

      {/* Print content */}
      <div id="print-content" style={{ display: 'none' }}>
        <h2 style={{ 
          textAlign: "center", 
          marginBottom: "20px",
          fontSize: "16px",
          fontWeight: "600",
          color: "#333"
        }}>
          {type === "daily" ? "Daily Sales Report" : type === "weekend" ? "Weekend Sales Report" : "Simplified Sales Report"}
        </h2>

        <table>
          <thead>
            <tr>
              <th style={{ textAlign: 'left' }}>Item Name</th>
              <th style={{ textAlign: 'right' }}>Quantity</th>
              {type !== "simplified" && <th style={{ textAlign: 'right' }}>Remaining Stock</th>}
              <th style={{ textAlign: 'right' }}>Wholesale Price (₹)</th>
              <th style={{ textAlign: 'right' }}>Total (₹)</th>
              {type === "simplified" && <th style={{ textAlign: 'right' }}>Total Profit (₹)</th>}
            </tr>
          </thead>
          <tbody>
            {data.items.map((item: any, index: number) => (
              <React.Fragment key={`${item.itemName}-${index}`}>
                {index > 0 && data.items[index - 1].wholesalerName !== item.wholesalerName && (
                  <tr>
                    <td colSpan={type === "simplified" ? 5 : 6} className="wholesaler-header">
                      {item.wholesalerName}
                    </td>
                  </tr>
                )}
                {index === 0 && (
                  <tr>
                    <td colSpan={type === "simplified" ? 5 : 6} className="wholesaler-header">
                      {item.wholesalerName}
                    </td>
                  </tr>
                )}
                <tr>
                  <td>{item.itemName}</td>
                  <td style={{ textAlign: 'right' }}>{item.quantity}</td>
                  {type !== "simplified" && (
                    <td style={{ textAlign: 'right' }}>{item.remainingStock || "N/A"}</td>
                  )}
                  <td style={{ textAlign: 'right' }}>₹{item.wholesalePrice}</td>
                  <td style={{ textAlign: 'right' }}>₹{(item.wholesalePrice * item.quantity).toFixed(2)}</td>
                  {type === "simplified" && <td style={{ textAlign: 'right' }}>₹{item.profit}</td>}
                </tr>
                {index === data.items.findLastIndex((i: any) => i.wholesalerName === item.wholesalerName) && (
                  <tr className="subtotal-row">
                    <td colSpan={type === "simplified" ? 3 : 4} style={{ textAlign: 'right' }}>
                      Subtotal
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      ₹
                      {data.items
                        .filter((i: any) => i.wholesalerName === item.wholesalerName)
                        .reduce((sum: number, i: any) => sum + (i.wholesalePrice * i.quantity), 0)
                        .toFixed(2)}
                    </td>
                    {type === "simplified" && (
                      <td style={{ textAlign: 'right' }}>
                        ₹
                        {data.items
                          .filter((i: any) => i.wholesalerName === item.wholesalerName)
                          .reduce((sum: number, i: any) => sum + i.profit, 0)
                          .toFixed(2)}
                      </td>
                    )}
                  </tr>
                )}
              </React.Fragment>
            ))}
            <tr className="grand-total-row">
              <td colSpan={type === "simplified" ? 3 : 4} style={{ textAlign: 'right' }}>
                Grand Total
              </td>
              <td style={{ textAlign: 'right' }}>
                ₹{data.items.reduce((sum: number, item: any) => sum + (item.wholesalePrice * item.quantity), 0).toFixed(2)}
              </td>
              {type === "simplified" && (
                <td style={{ textAlign: 'right' }}>
                  ₹{data.totalProfit.toFixed(2)}
                </td>
              )}
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
} 