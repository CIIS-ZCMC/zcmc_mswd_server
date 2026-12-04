import React from "react"
import { router, usePage } from "@inertiajs/react"
import { BarChart3, Timer } from "lucide-react"
import { cn } from "@/lib/utils"

export const ReportsSubnav: React.FC = () => {
  const page = usePage()
  const pathname = page.url.split("?")[0]

  const isSocialCases =
    pathname === "/reports" ||
    pathname === "/reports/index" ||
    pathname.startsWith("/reports/social-cases")
  const isTurnaround = pathname.startsWith("/reports/turnaround")

  return (
    <div className="flex flex-wrap items-center gap-2.5 px-[24px] pt-[20px]">
      <button
        onClick={() => router.visit("/reports/social-cases")}
        className={cn(
          "flex h-[36px] cursor-pointer items-center gap-[6px] rounded-full border px-[14px] text-[13px] font-semibold transition-all",
          isSocialCases
            ? "border-transparent bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
            : "border-[#cfd7e4] bg-white text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
        )}
      >
        <BarChart3 className="size-4 text-[#1f5fd6] dark:text-primary" />
        <span>Social Cases Report</span>
      </button>

      <button
        onClick={() => router.visit("/reports/turnaround")}
        className={cn(
          "flex h-[36px] cursor-pointer items-center gap-[6px] rounded-full border px-[14px] text-[13px] font-semibold transition-all",
          isTurnaround
            ? "border-transparent bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
            : "border-[#cfd7e4] bg-white text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
        )}
      >
        <Timer className="size-4 text-[#1f5fd6] dark:text-primary" />
        <span>Turnaround Time (TAT)</span>
      </button>
    </div>
  )
}
