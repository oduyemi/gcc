"use client";
import { useCallback, useEffect, useState } from "react";
import {CheckCircle2, Clock3, MessageCircle, RefreshCw, X, AlertCircle} from "lucide-react";
import { CounsellingTable } from "@/components/admin/counselling/Table";
import type { CounsellingEntry, CounsellingStatus } from "@/types/counselling";


type ToastType = "success" | "error";

interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  type: ToastType;
}

export default function CounsellingPage() {
  const [requests, setRequests] = useState<CounsellingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback(
    (
      title: string,
      type: ToastType = "success",
      description?: string
    ) => {
      const id = Date.now() + Math.random();

      setToasts((previous) => [
        ...previous,
        { id, title, description, type },
      ]);

      window.setTimeout(() => {
        setToasts((previous) =>
          previous.filter((toast) => toast.id !== id)
        );
      }, 4000);
    },
    []
  );

  // Fetch counselling requests
  const fetchRequests = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await fetch("/api/counselling", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message ||
              "Failed to fetch counselling requests."
          );
        }

        setRequests(result.data ?? []);
      } catch (error) {
        console.error("COUNSELLING FETCH ERROR:", error);

        showToast(
          "Unable to load counselling requests.",
          "error",
          error instanceof Error
            ? error.message
            : "Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // Update request status
  const handleUpdateStatus = async (
    id: string,
    status: CounsellingStatus
  ) => {
    try {
      const response = await fetch(`/api/counselling/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update request."
        );
      }

      const updatedRequest: CounsellingEntry = result.data;

      setRequests((previous) =>
        previous.map((request) =>
          request._id === id ? updatedRequest : request
        )
      );

      showToast(
        status === "treated"
          ? "Request marked as treated."
          : "Request reopened.",
        "success"
      );
    } catch (error) {
      console.error("COUNSELLING UPDATE ERROR:", error);

      showToast(
        "Status update failed.",
        "error",
        error instanceof Error
          ? error.message
          : "Please try again."
      );
    }
  };

  // Delete request
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this counselling request? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/counselling/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete request."
        );
      }

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );

      showToast("Counselling request deleted.", "success");
    } catch (error) {
      console.error("COUNSELLING DELETE ERROR:", error);

      showToast(
        "Unable to delete request.",
        "error",
        error instanceof Error
          ? error.message
          : "Please try again."
      );
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const treatedCount = requests.filter(
    (request) => request.status === "treated"
  ).length;

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      <div className="fixed right-4 top-4 z-[200] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#111827] p-4 shadow-xl"
          >
            {toast.type === "success" ? (
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-green-400"
              />
            ) : (
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-400"
              />
            )}

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">
                {toast.title}
              </p>

              {toast.description && (
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setToasts((previous) =>
                  previous.filter(
                    (item) => item.id !== toast.id
                  )
                )
              }
              className="text-slate-500 transition-colors hover:text-white"
              aria-label="Dismiss notification"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">
            Counselling Requests
          </h1>

          <p className="mt-2 text-slate-400">
            Manage counselling requests and provide timely
            support to people seeking guidance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchRequests(true)}
          disabled={loading || refreshing}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-transparent p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Total Requests
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
              <MessageCircle
                size={19}
                className="text-purple-400"
              />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {requests.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            All counselling submissions
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-transparent p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Pending
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
              <Clock3
                size={19}
                className="text-yellow-400"
              />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold text-yellow-400">
            {pendingCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Awaiting attention
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-transparent p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Treated
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
              <CheckCircle2
                size={19}
                className="text-green-400"
              />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold text-green-400">
            {treatedCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Requests attended to
          </p>
        </div>
      </section>

      {/* Requests table */}
      <CounsellingTable
        requests={requests}
        loading={loading}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDelete}
      />
    </div>
  );
}
