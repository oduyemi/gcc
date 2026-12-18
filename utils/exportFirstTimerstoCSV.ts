import type { FirstTimerEntry } from "@/types/firstTimer";


const formatDate = (value?: string | Date | null): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

const getVisitorName = (entry: FirstTimerEntry): string => {
  const splitName = [entry.firstName, entry.surname]
    .filter(Boolean)
    .join(" ")
    .trim();

  return splitName || entry.fullname || "";
};

const safeCsvValue = (value: unknown): string => {
  let text = String(value ?? "");

  if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
};

export const exportFirstTimersCsv = (
  entries: FirstTimerEntry[],
  exportType: "all" | "filtered" = "all"
): boolean => {
  if (!entries.length) {
    return false;
  }

  const headers = [
    "Full Name",
    "Address",
    "Postcode",
    "Phone",
    "Email",
    "How They Heard About GCC",
    "Invited",
    "Invited By",
    "Visit Date",
    "Follow-up Status",
    "Contacted At",
    "Contacted By",
    "Contacted By Email",
    "Contacted By Role",
    "Submitted At",
    "Last Updated",
    "Record ID",
  ];

  const rows = entries.map((entry) => {
    const contactedByName = entry.treatedBy
      ? [
          entry.treatedBy.fname,
          entry.treatedBy.lname,
        ]
          .filter(Boolean)
          .join(" ")
          .trim()
      : "";

    return [
      getVisitorName(entry),
      entry.address,
      entry.postcode ?? entry.postCode,
      entry.phone,
      entry.email,
      entry.source,
      entry.isInvited ? "Yes" : "No",
      entry.isInvited ? entry.invitee || "" : "",
      formatDate(entry.visitDate),
      entry.status === "treated" ? "Contacted" : "Pending",
      formatDate(entry.treatedAt),
      contactedByName,
      entry.treatedBy?.email || "",
      entry.treatedBy?.role || "",
      formatDate(entry.createdAt),
      formatDate(entry.updatedAt),
      entry._id,
    ];
  });

  const csvContent = [
    headers.map(safeCsvValue).join(","),
    ...rows.map((row) => row.map(safeCsvValue).join(",")),
  ].join("\r\n");

  const blob = new Blob(["\uFEFF", csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `gcc-first-timers-${exportType}-${date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
