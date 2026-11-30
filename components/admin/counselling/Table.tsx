
"use client";

import { useState } from "react";

import {
  Eye,
  RotateCcw,
  CheckCircle2,
  Trash2,
  MessageCircle,
} from "lucide-react";

import { CounsellingDialog } from "@/components/admin/dialog/CounsellingDialog";

import type {
  CounsellingEntry,
  CounsellingStatus,
} from "@/types/counselling";

interface CounsellingTableProps {
  requests?: CounsellingEntry[];
  loading: boolean;
  onUpdateStatus: (
    id: string,
    status: CounsellingStatus
  ) => void;
  onDelete: (id: string) => void;
}

const statusStyles = (status: CounsellingStatus) =>
  status === "treated"
    ? "bg-green-500/15 text-green-400"
    : "bg-yellow-500/15 text-yellow-400";

export const CounsellingTable = ({
  requests = [],
  loading,
  onUpdateStatus,
  onDelete,
}: CounsellingTableProps) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] =
    useState<CounsellingEntry | null>(null);

  const openDetails = (request: CounsellingEntry) => {
    setSelected(request);
    setOpen(true);
  };

  const closeDetails = () => {
    setOpen(false);
    setSelected(null);
  };

  return (
    <section className="rounded-xl border border-white/10 bg-transparent p-4 md:p-5">
      {/* Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Counselling Requests
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Manage submitted counselling requests
          </p>
        </div>

        <span className="w-fit rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
          {requests.length} Requests
        </span>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-12 animate-pulse rounded-lg bg-white/[0.05]"
            />
          ))}
        </div>
      ) : requests.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/5">
            <MessageCircle
              size={28}
              className="text-slate-400"
            />
          </div>

          <h3 className="mt-4 font-semibold text-white">
            No counselling requests yet
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
            Counselling requests submitted through your
            website will appear here.
          </p>
        </div>
      ) : (
        /* Table */
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.03]">
                {[
                  "Name",
                  "Contact",
                  "Support Preview",
                  "Date",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.06]">
              {requests.map((request) => {
                const isTreated =
                  request.status === "treated";

                return (
                  <tr
                    key={request._id}
                    className="transition-colors hover:bg-white/[0.03]"
                  >
                    {/* Name */}
                    <td className="px-4 py-4">
                      <p className="font-semibold text-white">
                        {request.fullname}
                      </p>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-4">
                      <a
                        href={`mailto:${request.email}`}
                        className="text-sm text-slate-300 transition-colors hover:text-white"
                      >
                        {request.email}
                      </a>

                      <p className="mt-1 text-xs text-slate-500">
                        {request.phone}
                      </p>
                    </td>

                    {/* Support preview */}
                    <td className="max-w-[240px] px-4 py-4">
                      <p className="line-clamp-2 text-sm leading-5 text-slate-300">
                        {request.support}
                      </p>
                    </td>

                    {/* Date */}
                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-400">
                      {new Date(
                        request.createdAt
                      ).toLocaleDateString()}
                    </td>

                    {/* Status */}
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles(
                          request.status
                        )}`}
                      >
                        {request.status === "treated"
                          ? "Treated"
                          : "Pending"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(request)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <Eye size={13} />
                          View
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStatus(
                              request._id,
                              isTreated ? "pending" : "treated"
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            isTreated
                              ? "text-yellow-400 hover:bg-yellow-500/10"
                              : "text-green-400 hover:bg-green-500/10"
                          }`}
                        >
                          {isTreated ? (
                            <RotateCcw size={13} />
                          ) : (
                            <CheckCircle2 size={13} />
                          )}

                          {isTreated ? "Reopen" : "Treat"}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(request._id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/10"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Details dialog */}
      <CounsellingDialog
        isOpen={open}
        onClose={closeDetails}
        counselling={selected}
        onDelete={(id) => {
          onDelete(id);
          closeDetails();
        }}
        onUpdateStatus={(id, status) => {
          onUpdateStatus(id, status);

          setSelected((previous) =>
            previous?._id === id
              ? { ...previous, status }
              : previous
          );
        }}
      />
    </section>
  );
};
