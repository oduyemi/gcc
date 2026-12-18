"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  Users,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Church,
  HeartHandshake,
  SearchX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FirstTimerEntry } from "@/types/firstTimer";
import { FirstTimerStats } from "@/components/admin/follow-up/Stats";
import { FirstTimerFilters } from "@/components/admin/follow-up/Filters";
import { FirstTimerTable } from "@/components/admin/follow-up/Table";
import { FirstTimerViewDialog, FirstTimerTreatDialog, FirstTimerDeleteDialog } from "@/components/admin/follow-up/Dialogs";
import { exportFirstTimersCsv } from "@/utils/exportFirstTimerstoCSV";

function getVisitorName(entry: FirstTimerEntry) {
  const splitName = [entry.firstName, entry.surname]
    .filter(Boolean)
    .join(" ")
    .trim();

  return splitName || entry.fullname || "Unnamed Visitor";
}

export default function FollowUp() {
  const [entries, setEntries] = useState<FirstTimerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [search, setSearch] = useState("");

  const [selectedEntry, setSelectedEntry] =
    useState<FirstTimerEntry | null>(null);

  const [viewOpen, setViewOpen] = useState(false);
  const [treatOpen, setTreatOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchEntries = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const res = await fetch("/api/first-timers", {
        method: "GET",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      let json: {
        success?: boolean;
        message?: string;
        entries?: FirstTimerEntry[];
      };

      try {
        json = await res.json();
      } catch {
        throw new Error(
          "We couldn't understand the server response. Please try again."
        );
      }

      if (!res.ok || json.success !== true) {
        throw new Error(
          json.message ||
            "We couldn't retrieve the visitor records. Please try again."
        );
      }

      if (!Array.isArray(json.entries)) {
        throw new Error(
          "The server returned an unexpected response. Please try again."
        );
      }

      setEntries(json.entries);
    } catch (err) {
      console.error("Fetch first-timers error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading visitor records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchEntries();
  }, [fetchEntries]);

  // Client-side filtering.
  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return entries.filter((entry) => {
      const matchesStatus = !status || entry.status === status;
      const matchesSource = !source || entry.source === source;

      const searchableFields = [
        getVisitorName(entry),
        entry.firstName,
        entry.surname,
        entry.fullname,
        entry.email,
        entry.phone,
        entry.postcode,
        entry.postCode,
      ];

      const matchesSearch =
        !query ||
        searchableFields.some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );

      return matchesStatus && matchesSource && matchesSearch;
    });
  }, [entries, status, source, search]);

  const hasActiveFilters = Boolean(status || source || search.trim());

  const clearFilters = () => {
    setStatus("");
    setSource("");
    setSearch("");
  };

  const handleExportAll = () => {
    exportFirstTimersCsv(entries, "all");
  };

  const handleExportFiltered = () => {
    exportFirstTimersCsv(filteredEntries, "filtered");
  };

  const handleView = (entry: FirstTimerEntry) => {
    setSelectedEntry(entry);
    setViewOpen(true);
  };

  const handleTreat = (entry: FirstTimerEntry) => {
    setSelectedEntry(entry);
    setTreatOpen(true);
  };

  const handleDelete = (entry: FirstTimerEntry) => {
    setSelectedEntry(entry);
    setDeleteOpen(true);
  };

  const handleSuccess = () => {
    setSelectedEntry(null);
    void fetchEntries(true);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-2">
              <Users size={20} className="text-primary" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Church Follow-up
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            First-Timer Follow-up
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Manage new visitor registrations, track follow-up progress, and
            help every first-time visitor feel welcome.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportAll}
            disabled={loading || entries.length === 0}
            className="w-full border-white/10 bg-white/5 text-white hover:bg-white/10 sm:w-auto"
          >
            <Download size={16} className="mr-2" />
            Export All
            {entries.length > 0 && (
              <span className="ml-2 text-xs text-slate-400">
                ({entries.length})
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleExportFiltered}
            disabled={loading || filteredEntries.length === 0}
            className="w-full border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 sm:w-auto"
          >
            <FileSpreadsheet size={16} className="mr-2" />
            Export Filtered
            {filteredEntries.length > 0 && (
              <span className="ml-2 text-xs">
                ({filteredEntries.length})
              </span>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => void fetchEntries(true)}
            disabled={loading || refreshing}
            className="w-full border-white/10 bg-white/5 text-white hover:bg-white/10 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      <FirstTimerStats entries={entries} loading={loading} />

      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <ClipboardList size={19} className="text-primary" />
              Visitor Records
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredEntries.length} of {entries.length} records
            </p>
          </div>
        </div>

        <FirstTimerFilters
          status={status}
          source={source}
          search={search}
          onStatusChange={setStatus}
          onSourceChange={setSource}
          onSearchChange={setSearch}
        />

        {error && entries.length > 0 && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-red-400">
                We couldn't refresh the visitor records.
              </p>

              <p className="mt-1 text-sm text-red-400/80">{error}</p>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => void fetchEntries(true)}
              disabled={refreshing}
              className="border-red-500/20 text-red-400 hover:bg-red-500/10"
            >
              <RefreshCw
                size={14}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              Try Again
            </Button>
          </div>
        )}

        {loading && entries.length === 0 ? (
          <FirstTimerTable
            entries={[]}
            loading
            onView={handleView}
            onTreat={handleTreat}
            onDelete={handleDelete}
          />
        ) : error && entries.length === 0 ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
              <RefreshCw size={25} className="text-red-400" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-white">
              We're having trouble connecting.
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              We couldn't retrieve the visitor records right now. Please try
              again in a moment. Your existing registrations have not been
              affected.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchEntries(true)}
              disabled={refreshing}
              className="mt-6 border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <RefreshCw
                size={15}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              Try Again
            </Button>
          </div>
        ) : !error && entries.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center sm:py-16">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10">
              <Church size={30} className="text-primary" />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-white">
              Every new beginning starts with a welcome.
            </h3>

            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-400">
              There are no first-time visitor registrations yet. When someone
              fills out the welcome form, their details will appear here so
              the church can reach out, show care, and help them feel at home
              in our community.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-400">
              <HeartHandshake size={15} className="text-primary" />
              Every person matters. Every connection counts.
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchEntries(true)}
              disabled={refreshing}
              className="mt-7 border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <RefreshCw
                size={15}
                className={`mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
              Check for new registrations
            </Button>
          </div>
        ) : !error && filteredEntries.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
              <SearchX size={26} className="text-slate-400" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-white">
              No matching visitor records
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              We couldn't find any visitors matching your current search or
              filters. Try adjusting your search or clearing the filters to see
              all registrations.
            </p>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
                className="mt-6 border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <FirstTimerTable
            entries={filteredEntries}
            loading={loading}
            onView={handleView}
            onTreat={handleTreat}
            onDelete={handleDelete}
          />
        )}
      </div>

      <FirstTimerViewDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        entry={selectedEntry}
      />

      <FirstTimerTreatDialog
        open={treatOpen}
        onOpenChange={setTreatOpen}
        entry={selectedEntry}
        onSuccess={handleSuccess}
      />

      <FirstTimerDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        entry={selectedEntry}
        onSuccess={handleSuccess}
      />
    </div>
  );
}