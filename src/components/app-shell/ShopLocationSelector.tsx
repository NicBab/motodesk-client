
"use client";

import { useEffect } from "react";

import {
  Building2,
  ChevronDown,
} from "lucide-react";

import {
  useGetAccessibleLocationsQuery,
} from "@/store/api/locationsApi";

import {
  useAppDispatch,
  useAppSelector,
} from "@/store/hooks";

import {
  selectActiveOrganizationId,
  selectActiveLocationId,
  setActiveLocation,
} from "@/store/slices/workspaceSlice";

//************************************************************** */

type ShopLocationSelectorProps = {
  switchingEnabled: boolean;
  userId: string;
};

//************************************************************** */

export function ShopLocationSelector({
  switchingEnabled,
  userId,
}: ShopLocationSelectorProps) {
  const dispatch = useAppDispatch();

  const organizationId = useAppSelector(
    selectActiveOrganizationId,
  );

  const activeLocationId = useAppSelector(
    selectActiveLocationId,
  );

  const {
    currentData: locations,
    isLoading,
    isFetching,
    isError,
  } = useGetAccessibleLocationsQuery(
    organizationId ?? "",
    {
      skip: !organizationId,

      refetchOnMountOrArgChange: true,

      refetchOnFocus: true,

      refetchOnReconnect: true,

      pollingInterval: 60_000,
    },
  );

  //************************************************************** */

  const storageKey = `motodesk:shop:${userId}:${organizationId}`;

  const activeLocations = locations?.filter(
    (location) =>
      location.organizationId === organizationId &&
      location.status === "ACTIVE",
  );

  const selectedLocation = activeLocations?.find(
    (location) => location.id === activeLocationId,
  );

  const defaultLocation =
    activeLocations?.find(
      (location) => location.isDefault,
    ) ?? activeLocations?.[0];

  //************************************************************** */

  useEffect(() => {
    if (!organizationId || isError) {
      if (activeLocationId !== null) {
        // Keep the current scope; the server continues enforcing access.
        window.location.replace("/dashboard");
      }

      return;
    }

    if (!locations || isFetching) {
      return;
    }

    if (selectedLocation) {
      return;
    }

    // Never switch the live API cache to another shop.
    if (activeLocationId) {
      try { sessionStorage.removeItem(storageKey); } catch {}
      window.location.replace("/dashboard");
      return;
    }

    let savedId: string | null = null;
    try { savedId = sessionStorage.getItem(storageKey); } catch {}
    const nextLocationId = activeLocations?.find(
      (location) => location.id === savedId,
    )?.id ?? defaultLocation?.id ?? null;
    if (nextLocationId) dispatch(setActiveLocation(nextLocationId));
  }, [
    dispatch,
    storageKey,
    activeLocations,
    organizationId,
    activeLocationId,
    locations,
    selectedLocation,
    defaultLocation,
    isFetching,
    isError,
  ]);

  //************************************************************** */

  function handleLocationChange(locationId: string) {
    if (
      !switchingEnabled ||
      isFetching ||
      isError
    ) {
      return;
    }

    const accessibleLocation = activeLocations?.find(
      (location) => location.id === locationId,
    );

    if (!accessibleLocation) {
      return;
    }

    if (accessibleLocation.id === activeLocationId) return;
    try {
      sessionStorage.setItem(storageKey, accessibleLocation.id);
    } catch {
      return;
    }
    window.location.replace("/dashboard");
  }

  //************************************************************** */

  if (!organizationId) {
    return null;
  }

  if (isLoading || (!locations && !isError)) {
    return (
      <div
        role="status"
        className="flex h-9 items-center gap-2 text-xs text-zinc-400"
      >
        <Building2 className="h-4 w-4" />

        Loading shops...
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="status"
        className="flex h-9 items-center gap-2 text-xs text-red-400"
      >
        <Building2 className="h-4 w-4" />

        Shops unavailable
      </div>
    );
  }

  if (!activeLocations?.length) {
    return (
      <div
        role="status"
        className="flex h-9 items-center gap-2 text-xs text-amber-400"
      >
        <Building2 className="h-4 w-4" />

        No assigned shops
      </div>
    );
  }

  //************************************************************** */

  const hasMultipleLocations = activeLocations.length > 1;

  const canSwitch =
    switchingEnabled &&
    activeLocations.length > 1 &&
    !isFetching;

  //************************************************************** */

  return (
    <div
      className="relative flex min-w-0 items-center"
      title={
        !switchingEnabled
          ? "Operational shop switching is not yet enabled."
          : undefined
      }
    >
      <Building2
        aria-hidden="true"
        className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-400"
      />

      <select
        aria-label="Active shop location"
        value={
          selectedLocation?.id ??
          defaultLocation?.id ??
          ""
        }
        disabled={!canSwitch}
        onChange={(event) =>
          handleLocationChange(event.target.value)
        }
        className={`h-9 w-full min-w-0 appearance-none truncate rounded-lg border border-zinc-700 bg-zinc-800 pl-9 text-sm font-medium text-zinc-100 outline-none focus:border-orange-500 disabled:cursor-default ${hasMultipleLocations ? "pr-8" : "pr-3"}`}
      >
        {activeLocations.map((location) => (
          <option
            key={location.id}
            value={location.id}
          >
            {location.name}
          </option>
        ))}
      </select>

      {hasMultipleLocations && <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 h-4 w-4 text-zinc-400"
      />}
    </div>
  );
}

//************************************************************** */
