"use client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  MessageSquare,
  X,
  Trash2,
  RotateCcw,
  UserRound,
} from "lucide-react";
import { CounsellingEntry, CounsellingStatus } from "@/types/counselling";

interface CounsellingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  counselling: CounsellingEntry | null;
  onDelete?: (id: string) => void;
  onUpdateStatus?: (
    id: string,
    status: CounsellingStatus
  ) => void;
}

const statusStyles = (status: CounsellingStatus) =>
  status === "treated"
    ? "border-green-500/20 bg-green-500/10 text-green-400"
    : "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";

export const CounsellingDialog = ({
  isOpen,
  onClose,
  counselling,
  onDelete,
  onUpdateStatus,
}: CounsellingDialogProps) => {
  if (!counselling) return null;

  const isTreated = counselling.status === "treated";

  const initials = counselling.fullname
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm"
          />

          {/* Dialog wrapper */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center overflow-y-auto p-3 sm:p-5">
            <motion.div
              initial={{ opacity: 0, y: 25, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              transition={{
                duration: 0.25,
                ease: "easeOut",
              }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="counselling-dialog-title"
              className="relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-2xl"
            >
              {/* Header */}
              <div className="border-b border-white/10 px-5 py-5 sm:px-7">
                <div className="flex items-start justify-between gap-4 pr-8">
                  <div>
                    <h2
                      id="counselling-dialog-title"
                      className="text-xl font-bold text-white"
                    >
                      Counselling Request
                    </h2>

                    <p className="mt-1 text-sm text-gray-400">
                      Review the submitted support request
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusStyles(
                      counselling.status
                    )}`}
                  >
                    <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
                    {counselling.status}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="max-h-[calc(100vh-150px)] overflow-y-auto px-5 py-6 sm:px-7">
                <div className="space-y-6">
                  {/* Applicant */}
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-purple-600/20 text-lg font-bold text-purple-300 ring-1 ring-purple-500/20">
                      {initials || (
                        <UserRound size={24} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-xl font-bold text-white sm:text-2xl">
                        {counselling.fullname}
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Counselling Applicant
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-white/10" />

                  {/* Contact information */}
                  <section>
                    <h4 className="mb-4 text-xs font-semibold tracking-wider text-gray-500">
                      CONTACT INFORMATION
                    </h4>

                    <div className="space-y-5">
                      {/* Email */}
                      <div className="flex items-start gap-3">
                        <Mail
                          size={19}
                          className="mt-0.5 shrink-0 text-purple-300"
                        />

                        <div className="min-w-0">
                          <p className="text-sm text-gray-400">
                            Email Address
                          </p>

                          <a
                            href={`mailto:${counselling.email}`}
                            className="mt-1 block break-all text-sm text-blue-300 transition-colors hover:text-blue-200"
                          >
                            {counselling.email}
                          </a>
                        </div>
                      </div>

                      {/* Phone */}
                      <div className="flex items-start gap-3">
                        <Phone
                          size={19}
                          className="mt-0.5 shrink-0 text-purple-300"
                        />

                        <div>
                          <p className="text-sm text-gray-400">
                            Phone Number
                          </p>

                          <a
                            href={`tel:${counselling.phone}`}
                            className="mt-1 block text-sm text-blue-300 transition-colors hover:text-blue-200"
                          >
                            {counselling.phone}
                          </a>
                        </div>
                      </div>

                      {/* Date */}
                      <div className="flex items-start gap-3">
                        <Calendar
                          size={19}
                          className="mt-0.5 shrink-0 text-purple-300"
                        />

                        <div>
                          <p className="text-sm text-gray-400">
                            Date Submitted
                          </p>

                          <p className="mt-1 text-sm text-gray-200">
                            {new Date(
                              counselling.createdAt
                            ).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="border-t border-white/10" />

                  {/* Support request */}
                  <section>
                    <div className="mb-3 flex items-center gap-2">
                      <MessageSquare
                        size={18}
                        className="text-purple-300"
                      />

                      <h4 className="font-semibold text-white">
                        Support Request
                      </h4>
                    </div>

                    <div className="max-h-[300px] overflow-y-auto rounded-xl border border-white/10 bg-white/[0.04] p-5">
                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
                        {counselling.support}
                      </p>
                    </div>
                  </section>

                  <div className="border-t border-white/10" />

                  {/* Actions */}
                  <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row sm:flex-wrap">
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() =>
                          onDelete(counselling._id)
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        <Trash2 size={16} />
                        Delete Request
                      </button>
                    )}

                    {onUpdateStatus && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus(
                            counselling._id,
                            isTreated
                              ? "pending"
                              : "treated"
                          )
                        }
                        className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                          isTreated
                            ? "border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                            : "bg-green-600 text-white hover:bg-green-500"
                        }`}
                      >
                        {isTreated ? (
                          <RotateCcw size={16} />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}

                        {isTreated
                          ? "Reopen Request"
                          : "Mark as Treated"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
