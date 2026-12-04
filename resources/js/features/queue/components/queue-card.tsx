import React, { useMemo } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Ban,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  Play,
  User,
  UserCheck,
  UserCog,
} from "lucide-react"
import { visitLockedBy } from "../lib/visit-lock"
import type { ServiceVisit } from "../types"

interface QueueCardProps {
  visit: ServiceVisit
  now: number
  canManage: boolean
  currentUserId?: number | null
  canOverride?: boolean
  canAddToDar?: boolean
  /** The visit the signed-in worker is serving; Start and Take Over wait for it to end. */
  myActiveVisit?: ServiceVisit | null
  onStart?: (visit: ServiceVisit) => void
  onComplete?: (visit: ServiceVisit) => void
  onCancel?: (visit: ServiceVisit) => void
  onTakeOver?: (visit: ServiceVisit) => void
  onAddToDar?: (visit: ServiceVisit) => void
  onViewEncounter?: (visit: ServiceVisit) => void
}

function formatElapsed(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}m ${secs < 10 ? "0" : ""}${secs}s`
}

function getElapsedSeconds(fromIso: string, nowMs: number): number {
  if (!nowMs) return 0
  const fromMs = new Date(fromIso).getTime()
  return Math.max(0, Math.floor((nowMs - fromMs) / 1000))
}

export const QueueCard: React.FC<QueueCardProps> = ({
  visit,
  now,
  canManage,
  currentUserId,
  canOverride = false,
  canAddToDar = false,
  myActiveVisit = null,
  onStart,
  onComplete,
  onCancel,
  onTakeOver,
  onAddToDar,
  onViewEncounter,
}) => {
  const isWaiting = visit.status === "waiting"
  const isInProgress = visit.status === "in_progress"
  const isCompleted = visit.status === "completed"
  const lockedBy = visitLockedBy(visit, currentUserId)
  // One visit at a time: the server refuses a second Start or Take Over.
  const busyHint =
    myActiveVisit && myActiveVisit.id !== visit.id
      ? `Complete ${myActiveVisit.patient?.name ?? "your current patient"} first`
      : null
  // A DAR is its owner's, so only the worker who finished the visit can file it.
  const canFileDar =
    canAddToDar && isCompleted && visit.completedBy?.id === currentUserId

  // Live seconds calculation
  const elapsedSeconds = useMemo(() => {
    if (isWaiting) {
      return getElapsedSeconds(visit.arrivedAt, now)
    }
    if (isInProgress && visit.startedAt) {
      return getElapsedSeconds(visit.startedAt, now)
    }
    return 0
  }, [isWaiting, isInProgress, visit.arrivedAt, visit.startedAt, now])

  // Is this visit currently over target?
  const isOverTarget =
    (isWaiting && visit.withinTarget.waiting === false) ||
    (isInProgress && visit.withinTarget.processing === false) ||
    (isCompleted && visit.withinTarget.total === false)

  const isWithinTarget =
    (isWaiting && visit.withinTarget.waiting === true) ||
    (isInProgress && visit.withinTarget.processing === true) ||
    (isCompleted && visit.withinTarget.total === true)

  return (
    <Card
      className={`gap-0 rounded-[16px] border py-0 shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:bg-card ${
        isOverTarget
          ? "border-destructive/50 bg-white"
          : "border-[#e4e9f2] bg-white hover:border-[#1f5fd6]/50 dark:border-border"
      }`}
    >
      <CardContent className="space-y-[10px] p-[14px]">
        {/* Header: Patient Info & Encounter No */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <h5 className="line-clamp-1 text-[15px] leading-normal font-bold text-[#0c2a5b] dark:text-foreground">
              {visit.patient?.name || `Patient #${visit.patientId}`}
            </h5>
            <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#5b6678] dark:text-muted-foreground">
              <span>
                Hosp:{" "}
                <strong className="font-mono text-[#1b2433] dark:text-foreground">
                  {visit.patient?.hospital_id ?? "—"}
                </strong>
              </span>
              <span>•</span>
              <span className="font-semibold text-[#1f5fd6] dark:text-primary">
                #{visit.hisTransactionId}
              </span>
            </div>
          </div>

          <Badge
            variant="outline"
            className={`h-[24px] shrink-0 rounded-full border-transparent px-[10px] text-[12px] font-bold capitalize ${
              isWaiting
                ? "bg-[#fff5e0] text-[#8a5300] dark:bg-amber-950/60 dark:text-amber-300"
                : isInProgress
                  ? "bg-[#edf3fe] text-[#1f5fd6] dark:bg-blue-950/60 dark:text-blue-300"
                  : "bg-[#e8f6ef] text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300"
            }`}
          >
            {visit.status.replace("_", " ")}
          </Badge>
        </div>

        {/* Purpose / Remarks */}
        {visit.purpose && (
          <p className="line-clamp-1 text-[13px] text-[#5b6678] dark:text-muted-foreground">
            Purpose:{" "}
            <span className="font-medium text-[#1b2433] dark:text-foreground">
              {visit.purpose}
            </span>
          </p>
        )}

        {/* Compact Single-Line Timers & Compliance Block */}
        <div className="flex items-center justify-between gap-2 rounded-[12px] bg-[#f4f7fc] px-[12px] py-[8px] dark:bg-muted/40">
          <div className="flex flex-wrap items-center gap-1.5">
            <Clock className="size-4 shrink-0 text-[#1f5fd6] dark:text-primary" />
            <span className="text-[12px] font-semibold text-[#5b6678] dark:text-muted-foreground">
              {isWaiting ? "Wait:" : isInProgress ? "Serving:" : "Total:"}
            </span>
            <span className="font-mono text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
              {isCompleted
                ? visit.totalMinutes !== null
                  ? `${visit.totalMinutes}m`
                  : "—"
                : formatElapsed(elapsedSeconds)}
            </span>
            {isCompleted && (
              <span className="text-[12px] text-[#5b6678] dark:text-muted-foreground">
                (W:{" "}
                <strong className="font-mono text-[#1b2433] dark:text-foreground">
                  {visit.waitingMinutes !== null
                    ? `${visit.waitingMinutes}m`
                    : "—"}
                </strong>{" "}
                · P:{" "}
                <strong className="font-mono text-[#1b2433] dark:text-foreground">
                  {visit.processingMinutes !== null
                    ? `${visit.processingMinutes}m`
                    : "—"}
                </strong>
                )
              </span>
            )}
          </div>

          {/* Target Compliance Chip */}
          {isOverTarget ? (
            <Badge
              variant="destructive"
              className="h-[24px] shrink-0 rounded-full px-[10px] text-[12px] font-bold"
            >
              Over Target
            </Badge>
          ) : isWithinTarget ? (
            <Badge
              variant="outline"
              className="h-[24px] shrink-0 rounded-full border-transparent bg-[#e8f6ef] px-[10px] text-[12px] font-bold text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              Within Target
            </Badge>
          ) : null}
        </div>

        {/* Staff Attribution Footer */}
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#5b6678] dark:text-muted-foreground">
          <div className="flex items-center gap-1 truncate">
            {isInProgress ? (
              <>
                <UserCheck className="size-4 shrink-0 text-[#1f5fd6]" />
                <span className="truncate">
                  Serving:{" "}
                  <strong className="text-[#1b2433] dark:text-foreground">
                    {visit.servedBy?.name || "Worker"}
                  </strong>
                  {visit.takenOverBy && (
                    <span title={visit.takeoverReason ?? undefined}>
                      {" "}
                      (took over)
                    </span>
                  )}
                </span>
              </>
            ) : isCompleted ? (
              <>
                <CheckCircle2 className="size-4 shrink-0 text-[#146b43] dark:text-emerald-300" />
                <span className="truncate">
                  Served by:{" "}
                  <strong className="text-[#1b2433] dark:text-foreground">
                    {visit.servedBy?.name ||
                      visit.completedBy?.name ||
                      "Worker"}
                  </strong>
                </span>
              </>
            ) : (
              <>
                <User className="size-4 shrink-0" />
                <span className="truncate">
                  Received by:{" "}
                  <strong className="text-[#1b2433] dark:text-foreground">
                    {visit.receivedBy?.name || "Desk"}
                  </strong>
                </span>
              </>
            )}
          </div>

          <span className="shrink-0 font-mono text-[12px]">
            {new Date(visit.arrivedAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        {/* Interactive Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-[8px] border-t border-[#e4e9f2] pt-[10px] dark:border-border">
          {onViewEncounter && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onViewEncounter(visit)}
              className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
            >
              <ExternalLink className="size-4" />
              Encounter
            </Button>
          )}

          {canManage && (
            <div className="ml-auto flex flex-wrap items-center justify-end gap-[8px]">
              {(isWaiting || (isInProgress && !lockedBy)) && onCancel && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onCancel(visit)}
                  className="h-[36px] cursor-pointer gap-[6px] rounded-full px-[12px] text-[13px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Ban className="size-4" />
                  Cancel
                </Button>
              )}

              {isWaiting && onStart && (
                <Button
                  size="sm"
                  onClick={() => onStart(visit)}
                  disabled={busyHint !== null}
                  title={busyHint ?? undefined}
                  className="h-[36px] cursor-pointer gap-[6px] rounded-full bg-[#1f5fd6] px-[16px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Play className="size-4" />
                  Start
                </Button>
              )}

              {isInProgress && !lockedBy && onComplete && (
                <Button
                  size="sm"
                  onClick={() => onComplete(visit)}
                  className="h-[36px] cursor-pointer gap-[6px] rounded-full bg-[#1f5fd6] px-[16px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 className="size-4" />
                  Complete
                </Button>
              )}

              {lockedBy && canOverride && onTakeOver && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onTakeOver(visit)}
                  disabled={busyHint !== null}
                  title={busyHint ?? undefined}
                  className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
                >
                  <UserCog className="size-4" />
                  Take Over
                </Button>
              )}

              {canFileDar &&
                (visit.darEntryId !== null ? (
                  <Badge
                    variant="outline"
                    className="h-[24px] gap-1 rounded-full border-transparent bg-[#e8f6ef] px-[10px] text-[12px] font-bold text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300"
                  >
                    <FileCheck className="size-4" />
                    In DAR
                  </Badge>
                ) : (
                  onAddToDar && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAddToDar(visit)}
                      className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
                    >
                      <FileCheck className="size-4" />
                      Add to DAR
                    </Button>
                  )
                ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
