"use client";
import { useState } from "react";
import dayjs from "dayjs";
import {
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
  Users,
  Loader2,
} from "lucide-react";

import { FirstTimerEntry } from "@/types/firstTimer";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FirstTimerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: FirstTimerEntry | null;
  onSuccess?: () => void;
}

const Detail = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="min-w-0 space-y-1">
    <p className="text-xs uppercase tracking-wide text-slate-500">
      {label}
    </p>
    <div className="break-words text-sm text-slate-200">
      {children}
    </div>
  </div>
);

export const FirstTimerViewDialog = ({
  open,
  onOpenChange,
  entry,
}: Omit<FirstTimerDialogProps, "onSuccess">) => {
  if (!entry) return null;

  const contacted = entry.status === "treated";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>First-Timer Information</DialogTitle>
          <DialogDescription>
            Visitor details and follow-up history.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid gap-5 rounded-xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2">
            <Detail label="Full Name">
              <div className="flex items-center gap-2">
                <User size={16} className="shrink-0 text-primary" />
                {entry.fullname}
              </div>
            </Detail>

            <Detail label="Email">
              <div className="flex items-center gap-2">
                <Mail size={16} className="shrink-0 text-primary" />
                {entry.email}
              </div>
            </Detail>

            <Detail label="Phone">
              <div className="flex items-center gap-2">
                <Phone size={16} className="shrink-0 text-primary" />
                {entry.phone}
              </div>
            </Detail>

            <Detail label="Visit Date">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="shrink-0 text-primary" />
                {dayjs(entry.visitDate).format("DD MMMM YYYY")}
              </div>
            </Detail>

            <Detail label="Address">
              <div className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 shrink-0 text-primary" />
                {entry.address || "—"}
              </div>
            </Detail>

            <Detail label="Postcode">
              {entry.postcode || "—"}
            </Detail>

            <Detail label="Registration Submitted">
              {dayjs(entry.createdAt).format("DD MMM YYYY • h:mm A")}
            </Detail>

            <Detail label="Last Updated">
              {entry.updatedAt
                ? dayjs(entry.updatedAt).format("DD MMM YYYY • h:mm A")
                : "—"}
            </Detail>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="mb-3 text-xs uppercase tracking-wide text-slate-500">
              How They Heard About GCC
            </p>
            <span className="inline-flex rounded-full bg-indigo-500/15 px-3 py-1 text-sm font-medium text-indigo-400">
              {entry.source}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="mb-3 text-xs uppercase tracking-wide text-slate-500">
              Invitation Details
            </p>

            <div className="flex items-center gap-2">
              <Users size={16} className="text-primary" />
              <span className="text-sm text-slate-200">
                {entry.isInvited ? "Invited by someone" : "Not invited"}
              </span>
            </div>

            {entry.isInvited && (
              <p className="mt-2 text-sm text-slate-400">
                Invited by: {entry.invitee || "Not specified"}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  Follow-up Status
                </p>

                <span
                  className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                    contacted
                      ? "bg-green-500/15 text-green-400"
                      : "bg-yellow-500/15 text-yellow-400"
                  }`}
                >
                  {contacted ? (
                    <BadgeCheck size={14} />
                  ) : (
                    <Clock3 size={14} />
                  )}
                  {contacted ? "Contacted" : "Pending"}
                </span>
              </div>
            </div>

            {contacted && (
              <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
                <Detail label="Contacted By">
                  {entry.treatedBy
                    ? `${entry.treatedBy.fname} ${entry.treatedBy.lname}`
                    : "—"}
                </Detail>

                {entry.treatedBy?.role && (
                  <Detail label="Team Role">
                    {entry.treatedBy.role}
                  </Detail>
                )}

                <Detail label="Contacted At">
                  {entry.treatedAt
                    ? dayjs(entry.treatedAt).format("DD MMM YYYY • h:mm A")
                    : "—"}
                </Detail>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export const FirstTimerTreatDialog = ({
  open,
  onOpenChange,
  entry,
  onSuccess,
}: FirstTimerDialogProps) => {
  const [loading, setLoading] = useState(false);

  const handleContacted = async () => {
    if (!entry || loading) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/first-timers/${entry._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "treated" }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.message || "Failed to update visitor entry."
        );
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Mark contacted error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <CheckCircle2 size={22} className="text-green-500" />
            Mark Visitor as Contacted
          </AlertDialogTitle>

          <AlertDialogDescription className="space-y-3">
            <span className="block">
              Confirm that your follow-up team has contacted this visitor.
            </span>

            {entry && (
              <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">
                  {entry.fullname}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {entry.email}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {entry.phone}
                </p>
              </div>
            )}

            <span className="block text-sm">
              Your account will be recorded as the person who completed
              this follow-up.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={loading}
            onClick={(event) => {
              event.preventDefault();
              void handleContacted();
            }}
            className="bg-green-600 text-white hover:bg-green-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={16} />
                Updating...
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2" size={16} />
                Mark Contacted
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export const FirstTimerDeleteDialog = ({
  open,
  onOpenChange,
  entry,
  onSuccess,
}: FirstTimerDialogProps) => {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!entry || loading) return;

    try {
      setLoading(true);

      const res = await fetch(`/api/first-timers/${entry._id}`, {
        method: "DELETE",
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(
          json.message || "Failed to delete visitor entry."
        );
      }

      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      console.error("Delete first-timer error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Trash2 size={22} className="text-red-500" />
            Delete First-Timer Entry
          </AlertDialogTitle>

          <AlertDialogDescription className="space-y-3">
            <span className="block">
              This action cannot be undone. The visitor's registration
              will be permanently deleted.
            </span>

            {entry && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                <p className="font-semibold text-white">
                  {entry.fullname}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {entry.email}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {entry.phone}
                </p>
                <p className="mt-3 text-xs text-slate-500">
                  Visit date:{" "}
                  {dayjs(entry.visitDate).format("DD MMM YYYY")}
                </p>
              </div>
            )}

            <span className="block text-sm">
              Are you sure you want to permanently delete this record?
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={loading}
            onClick={(event) => {
              event.preventDefault();
              void handleDelete();
            }}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={16} />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2" size={16} />
                Delete Entry
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
