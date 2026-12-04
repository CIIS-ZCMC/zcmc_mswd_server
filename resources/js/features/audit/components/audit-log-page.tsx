import React, { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  ShieldCheck,
  History,
  ChevronLeft,
  ChevronRight,
  User,
  Clock,
  PlusCircle,
  Edit3,
  Trash2,
  RotateCcw,
  ExternalLink,
} from "lucide-react"
import { useActivityLog } from "../hooks/use-activity-log"
import { AuditLogFiltersView } from "./audit-log-filters"
import type { ActivityLogFilters } from "../api/activity-log-api"

interface AuditLogPageProps {
  onSelectPatient?: (patientId: string) => void
}

function getEventBadge(event: string | null) {
  switch (event) {
    case "created":
      return (
        <Badge
          variant="outline"
          className="gap-1 rounded-full border-transparent bg-[#e8f6ef] text-[12px] font-bold text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <PlusCircle className="size-3" /> Created
        </Badge>
      )
    case "updated":
      return (
        <Badge
          variant="outline"
          className="gap-1 rounded-full border-transparent bg-[#edf3fe] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
        >
          <Edit3 className="size-3" /> Updated
        </Badge>
      )
    case "deleted":
      return (
        <Badge
          variant="outline"
          className="gap-1 rounded-full border-transparent bg-destructive/10 text-[12px] font-bold text-destructive"
        >
          <Trash2 className="size-3" /> Deleted
        </Badge>
      )
    case "restored":
      return (
        <Badge
          variant="outline"
          className="gap-1 rounded-full border-transparent bg-[#fff5e0] text-[12px] font-bold text-[#8a5300] dark:bg-amber-950/60 dark:text-amber-300"
        >
          <RotateCcw className="size-3" /> Restored
        </Badge>
      )
    default:
      return (
        <Badge
          variant="outline"
          className="rounded-full text-[12px] font-semibold"
        >
          {event || "event"}
        </Badge>
      )
  }
}

export const AuditLogPage: React.FC<AuditLogPageProps> = ({
  onSelectPatient,
}) => {
  // Synchronize state with URL Search Params
  const [filters, setFilters] = useState<ActivityLogFilters>(() => {
    const params = new URLSearchParams(window.location.search)
    return {
      page: params.get("page") ? Number(params.get("page")) : 1,
      perPage: 25,
      userId: params.get("user") ? Number(params.get("user")) : undefined,
      event:
        (params.get("event") as "created" | "updated" | "deleted") || undefined,
      subjectType: params.get("subject") || undefined,
      dateFrom: params.get("from") || undefined,
      dateTo: params.get("to") || undefined,
    }
  })

  // Sync back to URL
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.page && filters.page > 1)
      params.set("page", String(filters.page))
    if (filters.userId) params.set("user", String(filters.userId))
    if (filters.event) params.set("event", filters.event)
    if (filters.subjectType) params.set("subject", filters.subjectType)
    if (filters.dateFrom) params.set("from", filters.dateFrom)
    if (filters.dateTo) params.set("to", filters.dateTo)

    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname
    window.history.replaceState(null, "", newUrl)
  }, [filters])

  const { data, isLoading, isError } = useActivityLog(filters)

  const handleFilterChange = (updated: Partial<ActivityLogFilters>) => {
    setFilters((prev) => ({ ...prev, ...updated }))
  }

  const handleClearFilters = () => {
    setFilters({ page: 1, perPage: 25 })
  }

  const activities = data?.data ?? []
  const page = data?.meta?.current_page ?? filters.page ?? 1
  const totalPages = data?.meta?.last_page ?? 1
  const total = data?.meta?.total ?? 0

  return (
    <div className="flex h-full flex-col space-y-[14px] overflow-y-auto bg-[#f4f7fc] px-[24px] py-[20px] text-foreground dark:bg-background">
      {/* Page Header */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary">
              <History className="size-[18px]" />
            </span>
            <h1 className="text-[24px] leading-[31.2px] font-bold tracking-[-0.4px] text-[#0c2a5b] dark:text-foreground">
              System Activity &amp; Audit Log
            </h1>
          </div>
          <p className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
            Centralized cross-patient audit trail of all intake, assessment, and
            custody operations.
          </p>
        </div>
        <Badge
          variant="secondary"
          className="h-[28px] rounded-full border-transparent bg-[#edf3fe] px-[11px] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
        >
          Total {total} Events Recorded
        </Badge>
      </div>

      {/* Filters Bar */}
      <AuditLogFiltersView
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Main Audit Log Table Card */}
      <Card className="flex flex-1 flex-col justify-between rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
            <span>Audit Trail Entries</span>
            <span className="text-[12px] font-normal text-[#5b6678] dark:text-muted-foreground">
              Page {page} of {totalPages}
            </span>
          </CardTitle>
          <CardDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
            Chronological audit events with user provenance and record links.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 overflow-x-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground">
              <Spinner className="mb-2 size-6" />
              <p className="text-[13px] font-semibold">
                Loading activity logs...
              </p>
            </div>
          ) : isError ? (
            <div className="rounded-[12px] border border-destructive/30 bg-destructive/10 p-6 text-center text-[13px] font-semibold text-destructive">
              Failed to load activity log. Please check your backend connection.
            </div>
          ) : activities.length === 0 ? (
            <div className="space-y-2 rounded-[12px] border border-dashed border-[#cfd7e4] p-12 text-center text-muted-foreground dark:border-border">
              <ShieldCheck className="mx-auto size-10 stroke-1 opacity-50" />
              <p className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                No activity log entries found
              </p>
              <p className="text-[13px]">
                No audit events match the selected filter criteria.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="mt-2 h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[12px] border border-[#e4e9f2] dark:border-border">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#e4e9f2] bg-[#f4f7fc] text-[#5b6678] dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
                  <tr>
                    <th className="p-3.5 font-semibold">Timestamp</th>
                    <th className="p-3.5 font-semibold">User / Staff</th>
                    <th className="p-3.5 font-semibold">Action Event</th>
                    <th className="p-3.5 font-semibold">Subject / Record</th>
                    <th className="p-3.5 font-semibold">Patient Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {activities.map((act) => (
                    <tr
                      key={act.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="p-3.5 whitespace-nowrap text-[#5b6678] dark:text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Clock className="size-3.5 text-[#1f5fd6] dark:text-primary" />
                          <span>
                            {act.created_at
                              ? new Date(act.created_at).toLocaleString()
                              : "—"}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 font-bold whitespace-nowrap text-[#0c2a5b] dark:text-foreground">
                        <div className="flex items-center gap-1.5">
                          <User className="size-3 text-muted-foreground" />
                          <span>{act.causer?.name || "System"}</span>
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        {getEventBadge(act.event)}
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-[#1b2433] dark:text-foreground">
                          {act.subject_label || act.description || act.event}
                        </div>
                        {act.subject_type && (
                          <div className="text-[12px] text-[#5b6678] dark:text-muted-foreground">
                            {act.subject_type} #{act.subject_id}
                          </div>
                        )}
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        {act.patient_id != null ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (act.patient_id != null) {
                                onSelectPatient?.(String(act.patient_id))
                              }
                            }}
                            className="h-[36px] gap-1 rounded-full px-[12px] text-[13px] font-semibold text-[#1f5fd6] hover:underline dark:text-primary"
                          >
                            Patient #{act.patient_id}{" "}
                            <ExternalLink className="size-3" />
                          </Button>
                        ) : (
                          <span className="text-muted-foreground italic">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>

        {/* Pager Footer */}
        <div className="flex items-center justify-between border-t border-[#e4e9f2] p-4 text-[13px] text-[#5b6678] dark:border-border dark:text-muted-foreground">
          <span>
            Page{" "}
            <strong className="text-[#0c2a5b] dark:text-foreground">
              {page}
            </strong>{" "}
            of{" "}
            <strong className="text-[#0c2a5b] dark:text-foreground">
              {totalPages}
            </strong>{" "}
            ({total} entries total)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handleFilterChange({ page: page - 1 })}
              className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
            >
              <ChevronLeft className="size-4" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handleFilterChange({ page: page + 1 })}
              className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
            >
              Next <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
