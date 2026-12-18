"use client";
import dayjs from "dayjs";
import { CheckCircle2, Eye, Trash2 } from "lucide-react";
import { DataTable } from "@/components/admin/DataTable";
import type { FirstTimerEntry } from "@/types/firstTimer";


interface FirstTimerTableProps {
  entries?: FirstTimerEntry[];
  loading?: boolean;
  onView: (entry: FirstTimerEntry) => void;
  onTreat: (entry: FirstTimerEntry) => void;
  onDelete: (entry: FirstTimerEntry) => void;
}


const getVisitorName = (entry: FirstTimerEntry): string => {
  const splitName = [entry.firstName, entry.surname]
    .filter(Boolean)
    .join(" ")
    .trim();

  return splitName || entry.fullname || "Unnamed Visitor";
};

const formatDate = (
  value?: string | Date | null,
  format = "DD MMM YYYY"
): string => {
  if (!value) return "—";

  const date = dayjs(value);

  return date.isValid() ? date.format(format) : "—";
};

const sourceColor = (source?: string) => {
  switch (source) {
    case "Friend or Family":
    case "Church Member":
      return "bg-indigo-500/15 text-indigo-400";

    case "Social Media":
    case "Church Website":
      return "bg-sky-500/15 text-sky-400";

    case "Google Search":
      return "bg-emerald-500/15 text-emerald-400";

    case "Community Event":
    case "Church Outreach":
      return "bg-orange-500/15 text-orange-400";

    case "Walk-in":
      return "bg-violet-500/15 text-violet-400";

    default:
      return "bg-slate-500/15 text-slate-300";
  }
};

export const FirstTimerTable = ({
  entries = [],
  loading = false,
  onView,
  onTreat,
  onDelete,
}: FirstTimerTableProps) => {
  return (
    <DataTable
      title="First-Timer Follow-up"
      data={entries}
      loading={loading}
      emptyMessage="No first-timer registrations found."
      columns={[
        {
          key: "visitor",
          header: "Visitor",
          render: (entry) => (
            <div className="min-w-[170px]">
              <p className="font-semibold text-white">
                {getVisitorName(entry)}
              </p>

              {entry.email && (
                <p className="break-all text-sm text-slate-400">
                  {entry.email}
                </p>
              )}

              {entry.phone && (
                <p className="text-xs text-slate-500">
                  {entry.phone}
                </p>
              )}

              {!entry.email && !entry.phone && (
                <p className="text-xs italic text-slate-500">
                  No contact details provided
                </p>
              )}
            </div>
          ),
        },
        {
          key: "source",
          header: "How They Heard",
          render: (entry) => (
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${sourceColor(
                entry.source
              )}`}
            >
              {entry.source || "Not specified"}
            </span>
          ),
        },
        {
          key: "invitation",
          header: "Invited",
          render: (entry) => (
            <div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  entry.isInvited
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-slate-500/15 text-slate-400"
                }`}
              >
                {entry.isInvited ? "Yes" : "No"}
              </span>

              {entry.isInvited && entry.invitee && (
                <p className="mt-2 text-xs text-slate-400">
                  By {entry.invitee}
                </p>
              )}
            </div>
          ),
        },
        {
          key: "visitDate",
          header: "Visit Date",
          render: (entry) => (
            <p className="whitespace-nowrap text-slate-300">
              {formatDate(entry.visitDate)}
            </p>
          ),
        },
        {
          key: "status",
          header: "Status",
          render: (entry) => (
            <div className="space-y-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  entry.status === "treated"
                    ? "bg-green-500/15 text-green-400"
                    : "bg-yellow-500/15 text-yellow-400"
                }`}
              >
                {entry.status === "treated"
                  ? "Contacted"
                  : "Pending"}
              </span>

              {entry.treatedAt && (
                <p className="whitespace-nowrap text-xs text-slate-500">
                  {formatDate(entry.treatedAt, "DD MMM • h:mm A")}
                </p>
              )}
            </div>
          ),
        },
        {
          key: "treatedBy",
          header: "Contacted By",
          render: (entry) => {
            const staffName = entry.treatedBy
              ? [
                  entry.treatedBy.fname,
                  entry.treatedBy.lname,
                ]
                  .filter(Boolean)
                  .join(" ")
                  .trim()
              : "";

            return entry.treatedBy ? (
              <div className="min-w-[120px]">
                <p className="font-medium text-white">
                  {staffName || "Team member"}
                </p>

                <p className="text-xs capitalize text-slate-400">
                  {entry.treatedBy.role || "Team member"}
                </p>
              </div>
            ) : (
              <span className="text-sm text-slate-500">
                —
              </span>
            );
          },
        },
        {
          key: "createdAt",
          header: "Submitted",
          render: (entry) => (
            <div className="whitespace-nowrap text-slate-400">
              <p>{formatDate(entry.createdAt)}</p>

              <p className="text-xs">
                {formatDate(entry.createdAt, "h:mm A")}
              </p>
            </div>
          ),
        },
      ]}
      actions={[
        {
          label: "View",
          icon: <Eye size={16} />,
          onClick: onView,
        },
        {
          label: "Mark Contacted",
          icon: <CheckCircle2 size={16} />,
          hidden: (entry) => entry.status === "treated",
          onClick: onTreat,
        },
        {
          label: "Delete",
          icon: <Trash2 size={16} />,
          destructive: true,
          onClick: onDelete,
        },
      ]}
    />
  );
};
