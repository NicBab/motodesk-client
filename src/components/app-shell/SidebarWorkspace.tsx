
"use client";

import { useRef, useState } from "react";

import Link from "next/link";

import {
  ChevronDown,
  Loader2,
  Settings,
} from "lucide-react";

import { toast } from "sonner";

import type { AuthSession } from "@/features/auth/auth.types";

import { LogoutButton } from "@/features/auth/components/LogoutButton";

import {
  switchInvitedOrganization,
} from "@/features/membership-invitations/api/switch-invited-organization";

import {
  useGetMyOrganizationsQuery,
} from "@/store/api/organizationsApi";


export function SidebarWorkspace({ session }: { session: AuthSession }) {
  const initials = `${session.user.firstName.charAt(0)}${session.user.lastName.charAt(0)}`;

  const [isSwitching, setIsSwitching] =
    useState(false);

  const switchingRef =
    useRef(false);

  const {
    currentData: memberships,
    isLoading,
    isError,
  } = useGetMyOrganizationsQuery(
    undefined,
    {
      refetchOnMountOrArgChange: true,
    },
  );

  const activeOrganizationId =
    session.membership?.organizationId ?? "";

  const availableMemberships = (
    memberships ?? []
  ).filter(
    (membership) =>
      membership.status === "ACTIVE" &&
      membership.organization.status === "ACTIVE",
  );

  const hasCurrentOrganization =
    availableMemberships.some(
      (membership) =>
        membership.organization.id ===
        activeOrganizationId,
    );

  //************************************************************** */

  async function handleOrganizationChange(
    organizationId: string,
  ) {
    if (
      !organizationId ||
      organizationId === activeOrganizationId ||
      switchingRef.current
    ) {
      return;
    }

    switchingRef.current = true;

    setIsSwitching(true);

    try {
      await switchInvitedOrganization(
        organizationId,
      );

      // Start the selected workspace with a fresh application
      // instance so no cached data, permissions, open repair
      // orders, or component state from the previous
      // organization remain in memory.

      window.location.replace(
        "/dashboard",
      );
    } catch (error) {
      switchingRef.current = false;

      setIsSwitching(false);

      toast.error(
        "Unable to switch organization",
        {
          description:
            error instanceof Error
              ? error.message
              : "Please try again.",
        },
      );
    }
  }

  //************************************************************** */

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-400 motodesk-sidebar-hover hover:text-white"
        >
          <Settings className="h-4 w-4 shrink-0" />
          Settings
        </Link>

        <div className="flex items-center gap-3 border-t border-zinc-800 px-2 pt-3 pb-1">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zinc-800 text-xs font-semibold text-zinc-100 ring-1 ring-zinc-700">
            {initials.toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {session.user.firstName} {session.user.lastName}
            </p>
            <div className="relative flex min-w-0 items-center">
              <select
                aria-label="Switch organization"
                value={activeOrganizationId}
                disabled={isSwitching || isLoading || isError || availableMemberships.length === 0 || (hasCurrentOrganization && availableMemberships.length === 1)}
                onChange={(event) => void handleOrganizationChange(event.target.value)}
                className={`w-full min-w-0 appearance-none truncate rounded bg-transparent py-0.5 text-xs text-zinc-400 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:cursor-default ${(availableMemberships.length > 1 || (!hasCurrentOrganization && availableMemberships.length > 0)) || isLoading || isSwitching ? "pr-5" : "pr-0"}`}
              >
                {!hasCurrentOrganization && (
                  <option className="bg-zinc-900 text-white" value={activeOrganizationId}>
                    {session.membership?.organizationName ?? "MotoDesk"}
                  </option>
                )}
                {availableMemberships.map((membership) => (
                  <option className="bg-zinc-900 text-white" key={membership.id} value={membership.organization.id}>
                    {membership.organization.name}
                  </option>
                ))}
              </select>
              {isSwitching || isLoading ? (
                <Loader2 aria-hidden="true" className="pointer-events-none absolute right-0 h-3 w-3 animate-spin text-zinc-400" />
              ) : (availableMemberships.length > 1 || (!hasCurrentOrganization && availableMemberships.length > 0)) ? (
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-0 h-3 w-3 text-zinc-400" />
              ) : null}
            </div>
          </div>
        </div>
        <LogoutButton variant="sidebar" />
      </div>

      {isSwitching && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-6 py-4 text-sm font-medium text-zinc-700 shadow-lg">
            <Loader2 className="h-5 w-5 animate-spin text-orange-500" />

            Switching organization...
          </div>
        </div>
      )}
    </>
  );
}
