import React, { useState } from "react"
import {
  BarChart3,
  Calendar,
  Download,
  Filter,
  Layers,
  PieChart,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ReportsSubnav } from "./reports-subnav"
import {
  useReportExport,
  useSocialCaseReports,
} from "../hooks/use-social-case-reports"
import type { SocialCaseReportParams } from "../types/report.types"

function formatCurrency(val: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(val || 0)
}

export const SocialCaseReportsPage: React.FC = () => {
  const [datePreset, setDatePreset] = useState<string>("this_month")
  const [dateFrom, setDateFrom] = useState<string>(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
      .toISOString()
      .substring(0, 10)
  })
  const [dateTo, setDateTo] = useState<string>(() => {
    return new Date().toISOString().substring(0, 10)
  })
  const [admissionType, setAdmissionType] = useState<string>("ALL")
  const [caseType, setCaseType] = useState<string>("ALL")

  const handlePresetChange = (preset: string) => {
    setDatePreset(preset)
    const now = new Date()
    if (preset === "this_month") {
      setDateFrom(
        new Date(now.getFullYear(), now.getMonth(), 1)
          .toISOString()
          .substring(0, 10)
      )
      setDateTo(now.toISOString().substring(0, 10))
    } else if (preset === "last_month") {
      setDateFrom(
        new Date(now.getFullYear(), now.getMonth() - 1, 1)
          .toISOString()
          .substring(0, 10)
      )
      setDateTo(
        new Date(now.getFullYear(), now.getMonth(), 0)
          .toISOString()
          .substring(0, 10)
      )
    } else if (preset === "this_quarter") {
      const qMonth = Math.floor(now.getMonth() / 3) * 3
      setDateFrom(
        new Date(now.getFullYear(), qMonth, 1).toISOString().substring(0, 10)
      )
      setDateTo(now.toISOString().substring(0, 10))
    } else if (preset === "year_to_date") {
      setDateFrom(
        new Date(now.getFullYear(), 0, 1).toISOString().substring(0, 10)
      )
      setDateTo(now.toISOString().substring(0, 10))
    }
  }

  const queryParams: SocialCaseReportParams = {
    date_from: dateFrom || undefined,
    date_to: dateTo || undefined,
    admission_type: admissionType !== "ALL" ? admissionType : undefined,
    case_type: caseType !== "ALL" ? caseType : undefined,
  }

  const { data, isLoading, error, refetch, isFetching } =
    useSocialCaseReports(queryParams)
  const { downloadExport, isExporting, canGenerate } = useReportExport()

  const kpis = data?.kpis ?? {
    totalCases: 0,
    openedCases: 0,
    closedCases: 0,
    activeCases: 0,
    totalFinancialAssistance: 0,
    totalPatientsServed: 0,
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#f4f7fc] text-foreground transition-colors duration-200 dark:bg-background">
      {/* Sub Navigation */}
      <ReportsSubnav />

      {/* Header Banner */}
      <div className="px-[24px] pt-[16px]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary">
                <BarChart3 className="size-[18px]" />
              </span>
              <h1 className="text-[24px] leading-[31.2px] font-bold tracking-[-0.4px] text-[#0c2a5b] dark:text-foreground">
                Social Case Reports
              </h1>
            </div>
            <p className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
              Aggregate caseload statistics, MSWD classifications, and
              assistance disaggregation.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-[36px] cursor-pointer gap-[6px] rounded-full border border-[#cfd7e4] bg-white px-[14px] text-[13px] font-semibold text-[#0c2a5b] hover:bg-[#f4f7fc] dark:border-border dark:bg-card dark:text-foreground"
            >
              <RefreshCw
                className={`size-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>

            {canGenerate && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  disabled={isExporting}
                  className="inline-flex h-[36px] cursor-pointer items-center gap-[6px] rounded-full bg-[#1f5fd6] px-[14px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8] disabled:opacity-50"
                >
                  <Download className="size-4" />
                  {isExporting ? "Exporting..." : "Export Report"}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => downloadExport(queryParams, "csv")}
                    className="cursor-pointer text-[13px] font-medium"
                  >
                    Export as CSV (.csv)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => downloadExport(queryParams, "xlsx")}
                    className="cursor-pointer text-[13px] font-medium"
                  >
                    Export as Excel (.xlsx)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => downloadExport(queryParams, "pdf")}
                    className="cursor-pointer text-[13px] font-medium"
                  >
                    Export as PDF Document (.pdf)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full flex-1 space-y-[14px] px-[24px] py-[14px]">
        {/* Filters Card */}
        <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
              <div className="grid w-full flex-1 grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-5 lg:w-auto">
                {/* Preset Selector */}
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
                    <Calendar className="size-3.5 text-[#1f5fd6] dark:text-primary" />{" "}
                    Period Preset
                  </Label>
                  <Select
                    value={datePreset}
                    onValueChange={(val) =>
                      handlePresetChange(val || "this_month")
                    }
                  >
                    <SelectTrigger className="w-full rounded-full border-[#cfd7e4] bg-white text-[13px] data-[size=default]:h-[36px] dark:border-border dark:bg-card">
                      <SelectValue placeholder="Preset" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="this_month">This Month</SelectItem>
                      <SelectItem value="last_month">Last Month</SelectItem>
                      <SelectItem value="this_quarter">This Quarter</SelectItem>
                      <SelectItem value="year_to_date">
                        Year to Date (YTD)
                      </SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date From */}
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
                    From Date
                  </Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => {
                      setDateFrom(e.target.value)
                      setDatePreset("custom")
                    }}
                    className="h-[36px] w-full rounded-full border-[#cfd7e4] bg-white text-[13px] md:text-[13px] dark:border-border dark:bg-card"
                  />
                </div>

                {/* Date To */}
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
                    To Date
                  </Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value)
                      setDatePreset("custom")
                    }}
                    className="h-[36px] w-full rounded-full border-[#cfd7e4] bg-white text-[13px] md:text-[13px] dark:border-border dark:bg-card"
                  />
                </div>

                {/* Admission Type Filter */}
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
                    <Filter className="size-3.5 text-[#1f5fd6] dark:text-primary" />{" "}
                    Admission Type
                  </Label>
                  <Select
                    value={admissionType}
                    onValueChange={(val) => setAdmissionType(val || "ALL")}
                  >
                    <SelectTrigger className="w-full rounded-full border-[#cfd7e4] bg-white text-[13px] data-[size=default]:h-[36px] dark:border-border dark:bg-card">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Admission Types</SelectItem>
                      <SelectItem value="Inpatient">Inpatient</SelectItem>
                      <SelectItem value="Outpatient">Outpatient</SelectItem>
                      <SelectItem value="Emergency">Emergency (ER)</SelectItem>
                      <SelectItem value="Walk-In">Walk-In / House</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Case Type Filter */}
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-[13px] font-semibold text-[#0c2a5b] dark:text-foreground">
                    <Filter className="size-3.5 text-[#1f5fd6] dark:text-primary" />{" "}
                    Case Type
                  </Label>
                  <Select
                    value={caseType}
                    onValueChange={(val) => setCaseType(val || "ALL")}
                  >
                    <SelectTrigger className="w-full rounded-full border-[#cfd7e4] bg-white text-[13px] data-[size=default]:h-[36px] dark:border-border dark:bg-card">
                      <SelectValue placeholder="All case types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Case Types</SelectItem>
                      <SelectItem value="General">General Medical</SelectItem>
                      <SelectItem value="Pediatric">Pediatric</SelectItem>
                      <SelectItem value="OB-GYN">OB-GYN</SelectItem>
                      <SelectItem value="Surgical">Surgical</SelectItem>
                      <SelectItem value="Psychiatric">Psychiatric</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Protective Exclusion Notice Banner */}
        <div className="flex items-center gap-3 rounded-[12px] border border-[#f0dcae] bg-[#fff5e0] p-3.5 text-[13px] text-[#8a5300] dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <ShieldAlert className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>Confidentiality Notice:</strong> Protective case specifics
            (e.g. sensitive legal narratives and protective identity data) are
            automatically excluded from aggregate public reports for statutory
            compliance.
          </span>
        </div>

        {/* Error / Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-[16px]" />
            <Skeleton className="h-28 rounded-[16px]" />
            <Skeleton className="h-28 rounded-[16px]" />
            <Skeleton className="h-28 rounded-[16px]" />
          </div>
        ) : error ? (
          <Alert variant="destructive" className="border-2 p-5">
            <AlertTitle className="text-base font-bold">
              Failed to Load Reports
            </AlertTitle>
            <AlertDescription className="mt-1 text-[13px] font-medium">
              Could not retrieve statistical data from the reporting service.
              Please check your network connection and permissions.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {/* Top KPI Stat Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardDescription className="text-[13px] font-semibold text-[#5b6678] dark:text-muted-foreground">
                      Total Cases Handled
                    </CardDescription>
                    <Layers className="size-4 text-[#1f5fd6] dark:text-primary" />
                  </div>
                  <CardTitle className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
                    {kpis.totalCases.toLocaleString()}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-2 pt-0 text-[12px] text-[#5b6678] dark:text-muted-foreground">
                  <Badge
                    variant="secondary"
                    className="rounded-full border-transparent bg-[#edf3fe] text-[12px] font-bold text-[#1f5fd6] dark:bg-primary/10 dark:text-primary"
                  >
                    {kpis.activeCases} active
                  </Badge>
                  <span>• {kpis.closedCases} closed</span>
                </CardContent>
              </Card>

              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardDescription className="text-[13px] font-semibold text-[#5b6678] dark:text-muted-foreground">
                      Patients Served
                    </CardDescription>
                    <Users className="size-4 text-[#1f5fd6] dark:text-primary" />
                  </div>
                  <CardTitle className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
                    {kpis.totalPatientsServed.toLocaleString()}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-[12px] text-[#5b6678] dark:text-muted-foreground">
                  Unique patient profiles assessed
                </CardContent>
              </Card>

              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardDescription className="text-[13px] font-semibold text-[#5b6678] dark:text-muted-foreground">
                      New Cases Opened
                    </CardDescription>
                    <TrendingUp className="size-4 text-[#1f5fd6] dark:text-primary" />
                  </div>
                  <CardTitle className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
                    {kpis.openedCases.toLocaleString()}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-[12px] text-[#5b6678] dark:text-muted-foreground">
                  Episodes initiated in selected window
                </CardContent>
              </Card>

              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardDescription className="text-[13px] font-semibold text-[#5b6678] dark:text-muted-foreground">
                      Total Assistance Disbursed
                    </CardDescription>
                    <Wallet className="size-4 text-[#1f5fd6] dark:text-primary" />
                  </div>
                  <CardTitle className="text-[24px] font-bold text-[#0c2a5b] dark:text-foreground">
                    {formatCurrency(kpis.totalFinancialAssistance)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 text-[12px] text-[#5b6678] dark:text-muted-foreground">
                  MSWD financial & medical assistance
                </CardContent>
              </Card>
            </div>

            {/* Breakdown Visualizations */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* MSWD Classification Disaggregation */}
              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                      <PieChart className="size-[18px] text-[#1f5fd6] dark:text-primary" />
                      Cases by MSWD Classification
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#cfd7e4] text-[12px] text-[#5b6678] dark:text-muted-foreground"
                    >
                      Categories A - D
                    </Badge>
                  </div>
                  <CardDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                    Patient classification distribution according to DOH MSWD
                    scoring.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {data?.byCategory.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                      No classification data available for this range.
                    </div>
                  ) : (
                    data?.byCategory.map((cat, idx) => {
                      const total = kpis.totalCases || 1
                      const pct =
                        cat.percentage ?? Math.round((cat.count / total) * 100)
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-[13px] font-semibold text-[#1b2433] dark:text-foreground">
                            <span>{cat.label}</span>
                            <span className="text-[#5b6678] dark:text-muted-foreground">
                              {cat.count.toLocaleString()} cases ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf3fe] dark:bg-muted">
                            <div
                              className="h-full rounded-full bg-[#1f5fd6] transition-all duration-500 dark:bg-primary"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>

              {/* Admission Type Breakdown */}
              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                      <Layers className="size-[18px] text-[#1f5fd6] dark:text-primary" />
                      Cases by Admission Encounter
                    </CardTitle>
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#cfd7e4] text-[12px] text-[#5b6678] dark:text-muted-foreground"
                    >
                      HIS Types
                    </Badge>
                  </div>
                  <CardDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                    Encounter mode at time of MSWD intake assessment.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {data?.byAdmissionType.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                      No encounter data available for this range.
                    </div>
                  ) : (
                    data?.byAdmissionType.map((item, idx) => {
                      const total = kpis.totalCases || 1
                      const pct =
                        item.percentage ??
                        Math.round((item.count / total) * 100)
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-[13px] font-semibold text-[#1b2433] dark:text-foreground">
                            <span>{item.label}</span>
                            <span className="text-[#5b6678] dark:text-muted-foreground">
                              {item.count.toLocaleString()} cases ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf3fe] dark:bg-muted">
                            <div
                              className="h-full rounded-full bg-[#1f5fd6] transition-all duration-500 dark:bg-primary"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>

              {/* Social Worker Caseload Distribution */}
              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                    <UserCheck className="size-[18px] text-[#1f5fd6] dark:text-primary" />
                    Caseload Distribution by Social Worker
                  </CardTitle>
                  <CardDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                    Active and assigned case volume per team member.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {data?.byWorker.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                      No worker caseload distribution recorded.
                    </div>
                  ) : (
                    data?.byWorker.map((worker, idx) => {
                      const total = kpis.totalCases || 1
                      const pct =
                        worker.percentage ??
                        Math.round((worker.count / total) * 100)
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-[13px] font-semibold text-[#1b2433] dark:text-foreground">
                            <span>{worker.label}</span>
                            <span className="text-[#5b6678] dark:text-muted-foreground">
                              {worker.count.toLocaleString()} cases ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf3fe] dark:bg-muted">
                            <div
                              className="h-full rounded-full bg-[#1f5fd6] transition-all duration-500 dark:bg-primary"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>

              {/* Case / Transaction Type Breakdown */}
              <Card className="rounded-[16px] border border-[#e4e9f2] bg-white shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-[16px] font-bold text-[#0c2a5b] dark:text-foreground">
                    <TrendingUp className="size-[18px] text-[#1f5fd6] dark:text-primary" />
                    Cases by Transaction / Service Type
                  </CardTitle>
                  <CardDescription className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                    Breakdown by clinical and social work service
                    classification.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-2">
                  {data?.byCaseType.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-[#5b6678] dark:text-muted-foreground">
                      No case transaction types recorded.
                    </div>
                  ) : (
                    data?.byCaseType.map((item, idx) => {
                      const total = kpis.totalCases || 1
                      const pct =
                        item.percentage ??
                        Math.round((item.count / total) * 100)
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between text-[13px] font-semibold text-[#1b2433] dark:text-foreground">
                            <span>{item.label}</span>
                            <span className="text-[#5b6678] dark:text-muted-foreground">
                              {item.count.toLocaleString()} cases ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#edf3fe] dark:bg-muted">
                            <div
                              className="h-full rounded-full bg-[#1f5fd6] transition-all duration-500 dark:bg-primary"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
