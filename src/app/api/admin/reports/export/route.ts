import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { filterOrdersByDateRange, parseReportDateParams } from "@/lib/orders/date-filter";
import { getOrders } from "@/lib/orders/store";
import {
  buildSalesReportWorkbook,
  salesReportFilename,
} from "@/lib/reports/excel-export";

export async function GET(request: Request) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { from, to } = parseReportDateParams(new URL(request.url).searchParams);
  const orders = filterOrdersByDateRange(getOrders(), from, to);
  const buffer = buildSalesReportWorkbook(orders);
  const filename = salesReportFilename(from, to);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
