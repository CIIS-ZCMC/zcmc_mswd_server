import React from "react"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { DatePicker } from "@/components/ui/date-picker"
import { FilterX } from "lucide-react"
import { userDisplayName } from "@/features/auth/api/auth-api"
import { useUsers } from "@/features/auth/hooks/use-users"
import type { ActivityLogFilters } from "../api/activity-log-api"

interface AuditLogFiltersProps {
  filters: ActivityLogFilters
  onFilterChange: (updated: Partial<ActivityLogFilters>) => void
  onClearFilters: () => void
}

export const AuditLogFiltersView: React.FC<AuditLogFiltersProps> = ({
  filters,
  onFilterChange,
  onClearFilters,
}) => {
  const usersQuery = useUsers()

  const parseDate = (val?: string) => (val ? new Date(val) : undefined)
  const formatDate = (date?: Date) => {
    if (!date) return undefined
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  const hasActiveFilters =
    Boolean(filters.userId) ||
    Boolean(filters.event) ||
    Boolean(filters.subjectType) ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo)

  return (
    <div className="grid grid-cols-1 gap-3 rounded-[16px] border border-[#e4e9f2] bg-white p-[12px] shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] sm:grid-cols-2 md:grid-cols-5 dark:border-border dark:bg-card">
      {/* User Filter */}
      <div>
        <label className="mb-1 block text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
          Staff User
        </label>
        <NativeSelect
          size="sm"
          value={filters.userId ? String(filters.userId) : ""}
          onChange={(e) =>
            onFilterChange({
              userId: e.target.value ? Number(e.target.value) : undefined,
              page: 1,
            })
          }
          className="w-full"
          selectClassName="rounded-full border-[#cfd7e4] bg-white px-3 text-[13px] data-[size=sm]:h-[36px] data-[size=sm]:text-[13px] dark:border-border dark:bg-card"
        >
          <option value="">All Users</option>
          {usersQuery.data?.map((u) => (
            <option key={u.id} value={u.id}>
              {userDisplayName(u)}
            </option>
          ))}
        </NativeSelect>
      </div>

      {/* Event Filter */}
      <div>
        <label className="mb-1 block text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
          Event Action
        </label>
        <NativeSelect
          size="sm"
          value={filters.event || ""}
          onChange={(e) =>
            onFilterChange({
              event:
                (e.target.value as
                  "created" | "updated" | "deleted" | "restored") || undefined,
              page: 1,
            })
          }
          className="w-full"
          selectClassName="rounded-full border-[#cfd7e4] bg-white px-3 text-[13px] data-[size=sm]:h-[36px] data-[size=sm]:text-[13px] dark:border-border dark:bg-card"
        >
          <option value="">All Events</option>
          <option value="created">Created</option>
          <option value="updated">Updated</option>
          <option value="deleted">Deleted</option>
          <option value="restored">Restored</option>
        </NativeSelect>
      </div>

      {/* Date From */}
      <div>
        <label className="mb-1 block text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
          From Date
        </label>
        <DatePicker
          date={parseDate(filters.dateFrom)}
          setDate={(d) => onFilterChange({ dateFrom: formatDate(d), page: 1 })}
          placeholder="Start date"
          className="h-[36px] w-full rounded-full border-[#cfd7e4] bg-white text-[13px] md:text-[13px] dark:border-border dark:bg-card"
        />
      </div>

      {/* Date To */}
      <div>
        <label className="mb-1 block text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
          To Date
        </label>
        <DatePicker
          date={parseDate(filters.dateTo)}
          setDate={(d) => onFilterChange({ dateTo: formatDate(d), page: 1 })}
          placeholder="End date"
          className="h-[36px] w-full rounded-full border-[#cfd7e4] bg-white text-[13px] md:text-[13px] dark:border-border dark:bg-card"
        />
      </div>

      {/* Clear Button */}
      <div className="flex items-end">
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="h-[36px] w-full cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
          >
            <FilterX className="size-4 text-muted-foreground" /> Clear Filters
          </Button>
        )}
      </div>
    </div>
  )
}
