import React, { useEffect, useState } from "react"
import { router } from "@inertiajs/react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { usePermission } from "@/features/auth/hooks/use-permission"
import { ApiError } from "@/lib/api-client"
import {
  Ban,
  Calendar,
  CheckCircle2,
  Hourglass,
  Loader2,
  LogIn,
  Play,
  RefreshCw,
  Search,
  Timer,
} from "lucide-react"
import {
  useCancelVisit,
  useCompleteVisit,
  useQueue,
  useStartVisit,
  useMyActiveVisit,
} from "../hooks/use-queue"
import { QueueCard } from "./queue-card"
import { TakeOverVisitDialog } from "./take-over-visit-dialog"
import { PatientQueueDialog } from "@/features/patients/components/dialogs/patient-queue-dialog"
import { VisitDarPrompt } from "./visit-dar-prompt"
import { VisitPrintPrompt } from "./visit-print-prompt"
import type { ServiceVisit } from "../types"

function getTodayString(): string {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export const QueueBoard: React.FC = () => {
  const canManage = usePermission("queue.manage")
  const canOverride = usePermission("queue.override")
  const canAddToDar = usePermission("dar.manage")
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState<string>(getTodayString)
  const [searchQuery, setSearchQuery] = useState("")
  const [timeInOpen, setTimeInOpen] = useState(false)
  // Arrival is stamped "now" by the server, so time-in belongs on today's board only.
  const isToday = selectedDate === getTodayString()

  const {
    data: queueData,
    isLoading,
    isFetching,
    refetch,
  } = useQueue(selectedDate)

  const startMutation = useStartVisit()
  const myActiveVisit = useMyActiveVisit()
  const completeMutation = useCompleteVisit()
  const cancelMutation = useCancelVisit()

  // SSR-safe ticker
  const [now, setNow] = useState<number>(0)
  useEffect(() => {
    setNow(Date.now())
    const interval = setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Modals for actions
  const [activeVisit, setActiveVisit] = useState<ServiceVisit | null>(null)
  const [completeOpen, setCompleteOpen] = useState(false)
  const [completeRemarks, setCompleteRemarks] = useState("")

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState("")

  const [actionError, setActionError] = useState<string | null>(null)

  const [takeOverVisit, setTakeOverVisit] = useState<ServiceVisit | null>(null)
  const [darVisit, setDarVisit] = useState<ServiceVisit | null>(null)
  // The completed visit being offered printables; the DAR question follows it.
  const [printVisit, setPrintVisit] = useState<ServiceVisit | null>(null)
  // True when the card's Add to DAR opened it, so the "Add to DAR?" question is skipped.
  const [darDirect, setDarDirect] = useState(false)

  const handleStart = async (visit: ServiceVisit) => {
    setActionError(null)
    try {
      await startMutation.mutateAsync(visit.id)
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to start service.")
    }
  }

  const handleOpenComplete = (visit: ServiceVisit) => {
    setActiveVisit(visit)
    setCompleteRemarks("")
    setActionError(null)
    setCompleteOpen(true)
  }

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeVisit) return
    setActionError(null)
    try {
      const completed = await completeMutation.mutateAsync({
        visitId: activeVisit.id,
        input: { remarks: completeRemarks.trim() || undefined },
      })
      setCompleteOpen(false)
      setActiveVisit(null)
      setPrintVisit(completed)
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to complete visit."
      )
    }
  }

  const handleOpenCancel = (visit: ServiceVisit) => {
    setActiveVisit(visit)
    setCancelReason("")
    setActionError(null)
    setCancelOpen(true)
  }

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeVisit) return
    if (!cancelReason.trim()) {
      setActionError("Please provide a reason for cancellation.")
      return
    }
    setActionError(null)
    try {
      await cancelMutation.mutateAsync({
        visitId: activeVisit.id,
        input: { cancelReason: cancelReason.trim() },
      })
      setCancelOpen(false)
      setActiveVisit(null)
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to cancel visit."
      )
    }
  }

  const handleViewEncounter = (visit: ServiceVisit) => {
    // Navigate to patient with the encounter selected
    router.visit(
      `/patients/${visit.patientId}?encounter=${visit.hisTransactionId}`
    )
  }

  // Filter lists based on search
  const filterVisits = (list: ServiceVisit[]) => {
    if (!searchQuery.trim()) return list
    const q = searchQuery.toLowerCase()
    return list.filter(
      (v) =>
        v.patient?.name?.toLowerCase().includes(q) ||
        String(v.hisTransactionId).includes(q) ||
        String(v.patient?.hospital_id ?? "").includes(q) ||
        v.purpose?.toLowerCase().includes(q)
    )
  }

  const waitingList = filterVisits(queueData?.waiting || [])
  const inProgressList = filterVisits(queueData?.inProgress || [])
  const completedList = filterVisits(queueData?.completed || [])

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#f4f7fc] xl:overflow-hidden dark:bg-background">
      {/* Top Header Bar */}
      <div className="flex shrink-0 flex-col gap-[14px] px-[24px] pt-[20px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-[12px]">
            <div className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary">
              <Timer className="size-[18px]" />
            </div>
            <div>
              <h1 className="text-[24px] leading-[31.2px] font-bold tracking-[-0.4px] text-[#0c2a5b] dark:text-foreground">
                Service Desk Queue Board
              </h1>
              <p className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                Real-time queue monitoring, patient tracking, and turnaround
                time benchmarks.
              </p>
            </div>
          </div>

          {/* Controls: Date Picker, Search & Refresh */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-56">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#5b6678] dark:text-muted-foreground" />
              <Input
                placeholder="Search patient, encounter..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-[36px] rounded-full border border-[#cfd7e4] bg-white pl-9 text-[13px] md:text-[13px] dark:border-border dark:bg-card"
              />
            </div>

            <div className="flex h-[36px] items-center gap-1.5 rounded-full border border-[#cfd7e4] bg-white px-3.5 text-[13px] dark:border-border dark:bg-card">
              <Calendar className="size-4 text-[#5b6678] dark:text-muted-foreground" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) =>
                  setSelectedDate(e.target.value || getTodayString())
                }
                className="bg-transparent text-[13px] font-semibold text-[#0c2a5b] focus:outline-none dark:text-foreground"
              />
            </div>

            {canManage && isToday && (
              <Button
                size="sm"
                onClick={() => setTimeInOpen(true)}
                className="h-[36px] cursor-pointer gap-[6px] rounded-full bg-[#1f5fd6] px-[16px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogIn className="size-4" />
                Time In
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
            >
              <RefreshCw
                className={`size-4 ${isFetching ? "animate-spin text-primary" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Summary Metric Counters */}
        <div className="grid grid-cols-1 gap-[14px] sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-[16px] border border-[#e4e9f2] bg-white px-[18px] py-[14px] shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] dark:border-border dark:bg-card">
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#fff5e0] text-[#8a5300] dark:bg-amber-950/60 dark:text-amber-300">
                <Hourglass className="size-[18px]" />
              </span>
              <span className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                Waiting in Queue
              </span>
            </div>
            <span className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
              {queueData?.summary.waiting ?? 0}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[16px] border border-[#e4e9f2] bg-white px-[18px] py-[14px] shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] dark:border-border dark:bg-card">
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-blue-950/60 dark:text-blue-300">
                <Play className="size-[18px]" />
              </span>
              <span className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                In Progress
              </span>
            </div>
            <span className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
              {queueData?.summary.inProgress ?? 0}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-[16px] border border-[#e4e9f2] bg-white px-[18px] py-[14px] shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] dark:border-border dark:bg-card">
            <div className="flex items-center gap-[12px]">
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#e8f6ef] text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="size-[18px]" />
              </span>
              <span className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                Served Today
              </span>
            </div>
            <span className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
              {queueData?.summary.completed ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* 3 Columns Queue Grid */}
      {/* Stacks below xl: beside the sidebar, three columns don't fit a laptop screen. */}
      <div className="flex-1 px-[24px] py-[20px] xl:min-h-0 xl:overflow-y-auto">
        <div className="grid grid-cols-1 gap-[14px] xl:h-full xl:min-h-[20rem] xl:grid-cols-3">
          {/* Column 1: Waiting */}
          <div className="flex flex-col overflow-hidden rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] xl:min-h-0 dark:border-border dark:bg-card">
            <div className="flex shrink-0 items-center justify-between border-b border-[#e4e9f2] px-[18px] py-[12px] dark:border-border">
              <div className="flex items-center gap-[10px] text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#fff5e0] text-[#8a5300] dark:bg-amber-950/60 dark:text-amber-300">
                  <Hourglass className="size-[18px]" />
                </span>
                <span>Waiting</span>
              </div>
              <Badge
                variant="secondary"
                className="h-[24px] min-w-[24px] rounded-full bg-[#edf3fe] px-[8px] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
              >
                {waitingList.length}
              </Badge>
            </div>

            <div className="max-h-96 flex-1 space-y-[10px] overflow-y-auto p-[12px] xl:max-h-none xl:min-h-0">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-[16px]" />
                ))
              ) : waitingList.length === 0 ? (
                <div className="flex h-36 flex-col items-center justify-center p-4 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                  <Hourglass className="mb-1.5 size-6 text-muted-foreground/40" />
                  <p className="font-medium">No patients waiting in queue.</p>
                </div>
              ) : (
                waitingList.map((visit) => (
                  <QueueCard
                    key={visit.id}
                    visit={visit}
                    now={now}
                    canManage={canManage}
                    myActiveVisit={myActiveVisit}
                    onStart={handleStart}
                    onCancel={handleOpenCancel}
                    onViewEncounter={handleViewEncounter}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 2: In Progress */}
          <div className="flex flex-col overflow-hidden rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] xl:min-h-0 dark:border-border dark:bg-card">
            <div className="flex shrink-0 items-center justify-between border-b border-[#e4e9f2] px-[18px] py-[12px] dark:border-border">
              <div className="flex items-center gap-[10px] text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-blue-950/60 dark:text-blue-300">
                  <Play className="size-[18px]" />
                </span>
                <span>In Progress</span>
              </div>
              <Badge
                variant="secondary"
                className="h-[24px] min-w-[24px] rounded-full bg-[#edf3fe] px-[8px] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
              >
                {inProgressList.length}
              </Badge>
            </div>

            <div className="max-h-96 flex-1 space-y-[10px] overflow-y-auto p-[12px] xl:max-h-none xl:min-h-0">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-[16px]" />
                ))
              ) : inProgressList.length === 0 ? (
                <div className="flex h-36 flex-col items-center justify-center p-4 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                  <Play className="mb-1.5 size-6 text-muted-foreground/40" />
                  <p className="font-medium">
                    No service visits currently in progress.
                  </p>
                </div>
              ) : (
                inProgressList.map((visit) => (
                  <QueueCard
                    key={visit.id}
                    visit={visit}
                    now={now}
                    canManage={canManage}
                    currentUserId={user?.id}
                    canOverride={canOverride}
                    myActiveVisit={myActiveVisit}
                    onComplete={handleOpenComplete}
                    onCancel={handleOpenCancel}
                    onTakeOver={setTakeOverVisit}
                    onViewEncounter={handleViewEncounter}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 3: Served Today */}
          <div className="flex flex-col overflow-hidden rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] xl:min-h-0 dark:border-border dark:bg-card">
            <div className="flex shrink-0 items-center justify-between border-b border-[#e4e9f2] px-[18px] py-[12px] dark:border-border">
              <div className="flex items-center gap-[10px] text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#e8f6ef] text-[#146b43] dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="size-[18px]" />
                </span>
                <span>Served Today</span>
              </div>
              <Badge
                variant="secondary"
                className="h-[24px] min-w-[24px] rounded-full bg-[#edf3fe] px-[8px] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
              >
                {completedList.length}
              </Badge>
            </div>

            <div className="max-h-96 flex-1 space-y-[10px] overflow-y-auto p-[12px] xl:max-h-none xl:min-h-0">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-[16px]" />
                ))
              ) : completedList.length === 0 ? (
                <div className="flex h-36 flex-col items-center justify-center p-4 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                  <CheckCircle2 className="mb-1.5 size-6 text-muted-foreground/40" />
                  <p className="font-medium">
                    No completed visits recorded for {selectedDate}.
                  </p>
                </div>
              ) : (
                completedList.map((visit) => (
                  <QueueCard
                    key={visit.id}
                    visit={visit}
                    now={now}
                    canManage={canManage}
                    currentUserId={user?.id}
                    canAddToDar={canAddToDar}
                    onAddToDar={(completed) => {
                      setDarDirect(true)
                      setDarVisit(completed)
                    }}
                    onViewEncounter={handleViewEncounter}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Complete Service */}
      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
              <CheckCircle2 className="size-5" />
              Complete Service Visit
            </DialogTitle>
            <DialogDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
              Conclude service for {activeVisit?.patient?.name || "Patient"}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCompleteSubmit} className="space-y-4 pt-1">
            {actionError && (
              <Alert variant="destructive" className="py-2 text-[13px]">
                <AlertDescription>{actionError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="remarks" className="text-[13px] font-semibold">
                Completion Remarks (Optional)
              </Label>
              <Textarea
                id="remarks"
                value={completeRemarks}
                onChange={(e) => setCompleteRemarks(e.target.value)}
                placeholder="Slip released, GL approved, assessment signed..."
                rows={2}
                className="text-[13px] md:text-[13px]"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
                onClick={() => setCompleteOpen(false)}
                disabled={completeMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={completeMutation.isPending}
                className="h-[36px] cursor-pointer gap-[6px] rounded-full bg-[#1f5fd6] px-[16px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {completeMutation.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                Confirm Complete
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal: Cancel Visit */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
              <Ban className="size-5" />
              Cancel Service Visit
            </DialogTitle>
            <DialogDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
              Cancel visit for {activeVisit?.patient?.name || "Patient"}.
              Cancelled visits are excluded from TAT calculations.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCancelSubmit} className="space-y-4 pt-1">
            {actionError && (
              <Alert variant="destructive" className="py-2 text-[13px]">
                <AlertDescription>{actionError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="cancelReason"
                className="text-[13px] font-semibold"
              >
                Reason for Cancellation{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="cancelReason"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Patient had to leave, duplicate entry, medical emergency..."
                rows={3}
                required
                className="text-[13px] md:text-[13px]"
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-border dark:bg-card dark:text-foreground"
                onClick={() => setCancelOpen(false)}
                disabled={cancelMutation.isPending}
              >
                Keep Visit
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={cancelMutation.isPending}
                className="h-[36px] cursor-pointer gap-[6px] rounded-full px-[16px] text-[13px] font-semibold"
              >
                {cancelMutation.isPending && (
                  <Loader2 className="size-3.5 animate-spin" />
                )}
                Confirm Cancellation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <PatientQueueDialog open={timeInOpen} onOpenChange={setTimeInOpen} />
      <TakeOverVisitDialog
        visit={takeOverVisit}
        onClose={() => setTakeOverVisit(null)}
      />
      <VisitPrintPrompt
        visit={printVisit}
        onClose={() => {
          if (canAddToDar && printVisit) {
            setDarDirect(false)
            setDarVisit(printVisit)
          }
          setPrintVisit(null)
        }}
      />
      <VisitDarPrompt
        visit={darVisit}
        skipQuestion={darDirect}
        onClose={() => setDarVisit(null)}
      />
    </div>
  )
}
