"use client";

import { X } from "lucide-react";
import { useGetOtherShopAvailabilityQuery } from "@/store/api/partsApi";
import type { Part } from "../part.types";

export function PartAvailabilityDialog({ organizationId, part, onClose }: { organizationId: string; part: Part; onClose: () => void }) {
  const { currentData, isFetching, isError, refetch } = useGetOtherShopAvailabilityQuery(
    { organizationId, partId: part.id }, { refetchOnMountOrArgChange: true },
  );
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onKeyDown={(event) => { if (event.key === "Escape") onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label="Other shop availability" className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-zinc-200 p-5">
          <div><h2 className="font-bold text-zinc-900">Other shop availability</h2><p className="text-sm text-zinc-500">{part.partNumber} — {part.description}</p></div>
          <button autoFocus type="button" aria-label="Close" onClick={onClose} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100"><X className="h-5 w-5" /></button>
        </header>
        <div className="max-h-[60vh] overflow-y-auto p-5 text-sm" aria-live="polite">
          {isFetching ? <p>Checking availability...</p> : isError ? <p>Availability could not be loaded. <button type="button" className="underline" onClick={() => void refetch()}>Retry</button></p> : !currentData?.length ? <p>No other active shops.</p> : currentData.map((shop) => (
            <div key={shop.shopLocationId} className="flex justify-between gap-4 border-b border-zinc-100 py-3"><span>{shop.name}</span><span className={shop.inStock ? "font-semibold text-green-700" : "text-zinc-500"}>{shop.inStock ? "In stock" : "Out of stock"}</span></div>
          ))}
        </div>
      </section>
    </div>
  );
}
