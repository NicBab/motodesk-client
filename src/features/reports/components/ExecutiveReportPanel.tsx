"use client";

import { useGetExecutiveReportQuery } from "@/store/api/reportsApi";
import type { GetReportsOverviewInput, ReportSummary } from "../report.types";
import { formatReportCurrency } from "../report.utils";

const metrics: { key: keyof ReportSummary; label: string; currency: boolean }[] = [
  { key: "totalRevenue", label: "Total revenue", currency: true },
  { key: "repairOrderRevenue", label: "Repair order revenue", currency: true },
  { key: "grossPosRevenue", label: "Gross POS revenue", currency: true },
  { key: "posReturnTotal", label: "POS returns", currency: true },
  { key: "netPosRevenue", label: "Net POS revenue", currency: true },
  { key: "laborRevenue", label: "Labor revenue", currency: true },
  { key: "partsRevenue", label: "Parts revenue", currency: true },
  { key: "shopSuppliesRevenue", label: "Shop supplies", currency: true },
  { key: "discountTotal", label: "Discounts", currency: true },
  { key: "taxCollected", label: "Tax collected", currency: true },
  { key: "repairOrderCount", label: "Repair orders", currency: false },
  { key: "billedLaborHours", label: "Billed hours", currency: false },
  { key: "employeeClockedHours", label: "Clocked hours", currency: false },
];

export function ExecutiveReportPanel(input: GetReportsOverviewInput) {
  const { currentData: report, isFetching, isError, refetch } = useGetExecutiveReportQuery(input, { refetchOnMountOrArgChange: true });
  if (isFetching) return <p className="p-6 text-sm text-zinc-500">Loading all locations...</p>;
  if (isError || !report) return <p className="p-6 text-sm text-zinc-600">Executive report unavailable. <button type="button" className="underline" onClick={() => void refetch()}>Retry</button></p>;
  return (
    <section className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <header className="border-b border-zinc-200 p-5"><h2 className="text-lg font-bold text-zinc-900">Executive financial overview</h2><p className="text-sm text-zinc-500">Location comparison and organization totals for the selected period.</p></header>
      <div className="overflow-x-auto"><table className="w-full text-sm tabular-nums"><thead className="bg-zinc-50"><tr><th scope="col" className="p-4 text-left">Metric</th>{report.locations.map(({ location }) => <th scope="col" key={location.id} className="whitespace-nowrap p-4 text-right">{location.name}{location.status === "ARCHIVED" ? " (Archived)" : ""}</th>)}<th scope="col" className="p-4 text-right">Organization total</th></tr></thead><tbody>{metrics.map((metric) => {
        const format = (summary: ReportSummary) => { const value = summary[metric.key]; return value === null ? "—" : metric.currency ? formatReportCurrency(value) : value.toLocaleString(); };
        return <tr key={metric.key} className="border-t border-zinc-100"><th scope="row" className="whitespace-nowrap p-4 text-left font-medium">{metric.label}</th>{report.locations.map(({ location, summary }) => <td key={location.id} className="p-4 text-right">{format(summary)}</td>)}<td className="p-4 text-right font-semibold">{format(report.summary)}</td></tr>;
      })}</tbody></table></div>
    </section>
  );
}
