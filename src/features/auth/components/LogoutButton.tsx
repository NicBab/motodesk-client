//************************************************************** */

"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { logout } from "../api/logout";

import { useAppDispatch } from "@/store/hooks";
import { baseApi } from "@/store/api/baseApi";
import { clearWorkspace } from "@/store/slices/workspaceSlice";

//************************************************************** */

export function LogoutButton({ variant = "default" }: { variant?: "default" | "sidebar" }) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  async function handleLogout() {
    setIsSubmitting(true);

    try {
      await logout();

      dispatch(clearWorkspace());
      dispatch(baseApi.util.resetApiState());

      router.replace("/login");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  //************************************************************** */

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isSubmitting}
      className={variant === "sidebar" ? "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-400 motodesk-sidebar-hover hover:text-white disabled:cursor-not-allowed disabled:opacity-60" : "rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"}
    >
      {variant === "sidebar" && <LogOut className="h-4 w-4 shrink-0" />}
      {isSubmitting
        ? "Signing out..."
        : "Sign out"}
    </button>
  );
}

//************************************************************** */