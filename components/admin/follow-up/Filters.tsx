"use client";
import { Filters } from "@/components/admin/Filters";


interface FirstTimerFiltersProps {
  status: string;
  source: string;
  search: string;
  onStatusChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onSearchChange: (value: string) => void;
}




const sourceOptions = [
  "Friend or Family",
  "Church Member",
  "Social Media",
  "Church Website",
  "Google Search",
  "Community Event",
  "Church Outreach",
  "Walk-in",
  "Other",
].map((source) => ({
  label: source,
  value: source,
}));

export const FirstTimerFilters = ({
  status,
  source,
  search,
  onStatusChange,
  onSourceChange,
  onSearchChange,
}: FirstTimerFiltersProps) => {
  return (
    <Filters
      filters={[
        {
          type: "select",
          value: status,
          placeholder: "Filter by status",
          options: [
            {
              label: "Pending",
              value: "pending",
            },
            {
              label: "Contacted",
              value: "treated",
            },
          ],
          onChange: onStatusChange,
        },
        {
          type: "select",
          value: source,
          placeholder: "How they heard about us",
          options: sourceOptions,
          onChange: onSourceChange,
        },
        {
          type: "input",
          value: search,
          placeholder: "Search by name, email, phone or postcode...",
          onChange: onSearchChange,
          width: "md:w-80",
        },
      ]}
    />
  );
};
