import { Badge } from "./ui/badge";
import { LeadStatus } from "../types";

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const variants: Record<LeadStatus, string> = {
    new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200",
    contacted: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200",
    "follow-up": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200",
    converted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200",
    lost: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200",
  };

  return (
    <Badge variant="outline" className={`${variants[status]} capitalize font-medium px-2.5 py-0.5 rounded-full`}>
      {status}
    </Badge>
  );
}
