import React, { useEffect, useState } from "react"
import { router, usePage } from "@inertiajs/react"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { usePermission } from "@/features/auth/hooks/use-permission"
import { usePendingApprovals } from "@/features/guarantees/hooks/use-approvals"
import { cn } from "@/lib/utils"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "JD"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function SpaceDashboardIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("size-[22px] shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M5 21q-.825 0-1.412-.587T3 19V5q0-.825.588-1.412T5 3h6v18H5Zm8 0v-8h8v6q0 .825-.587 1.413T19 21h-6Zm0-10V3h6q.825 0 1.413.588T21 5v6h-8Z" />
    </svg>
  )
}

function FolderSharedIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[22px] shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
      <circle cx="12" cy="11.5" r="2" />
      <path d="M8.5 16.5c.8-1.3 2-2 3.5-2s2.7.7 3.5 2" />
    </svg>
  )
}

function ApprovalIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[22px] shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
      <path d="M4 16h16" />
      <path d="M12 13s4-3.2 4-6.5a4 4 0 1 0-8 0C8 9.8 12 13 12 13Z" />
    </svg>
  )
}

function QueueIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[22px] shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  )
}

function BarChartIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[22px] shrink-0", className)}
      aria-hidden="true"
    >
      <line x1="6" y1="20" x2="6" y2="13" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="18" y1="20" x2="18" y2="9" />
    </svg>
  )
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[20px] shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

interface DashboardSidebarProps {
  /**
   * Ignored: the Approvals badge reads the real count. Kept only until the
   * dashboard page stops passing it.
   */
  pendingApprovalsCount?: number
  defaultCollapsed?: boolean
}

/**
 * Tracks the last rendered collapsed state across Inertia page mounts so
 * the sidebar preserves its open/closed state when navigating between pages.
 */
let lastCollapsedState: boolean | null = null

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  defaultCollapsed = false,
}) => {
  const [collapsed, setCollapsed] = useState<boolean>(
    () => lastCollapsedState ?? defaultCollapsed
  )

  useEffect(() => {
    lastCollapsedState = collapsed
  }, [collapsed])
  const { user, logout, isLoggingOut } = useAuth()
  const pageObj = usePage()
  const pathname = pageObj.url.split("?")[0]

  const canViewCases = usePermission("cases.view")
  const canViewPatients = usePermission("patients.view")
  const canManageQueue = usePermission("queue.manage")
  const canApprove = usePermission("guarantee.approve")
  const { data: pendingApprovals } = usePendingApprovals()
  const pendingApprovalsCount = pendingApprovals?.count ?? 0
  const canViewReports = usePermission("reports.view")
  const canManageDar = usePermission("dar.manage")
  const canViewAudit = usePermission("audit.view")

  const displayName = user?.employee_name || "Juan Dela Cruz"
  const displayRole =
    user?.role && user.role !== "Super Admin"
      ? user.role
      : "Medical Social Worker II"
  const initials =
    user?.employee_name && user.employee_name !== "Admin University"
      ? getInitials(user.employee_name)
      : "JD"

  const isDashboardActive = pathname === "/"
  const isCasesActive =
    pathname.startsWith("/patients") ||
    pathname.startsWith("/caseload") ||
    pathname.startsWith("/cases")
  const isQueueActive = pathname.startsWith("/queue")
  const isApprovalsActive = pathname.startsWith("/approvals")
  const isReportsActive = pathname.startsWith("/reports")
  const isDarActive = pathname.startsWith("/dar")
  const isAuditActive = pathname.startsWith("/audit")

  const handleOpenPatientCases = () => {
    router.visit("/patients")
  }

  return (
    <aside
      data-node-id={collapsed ? "147:705" : "147:644"}
      className={cn(
        "relative flex h-full shrink-0 flex-col gap-[4px] overflow-hidden border-r border-[rgba(12,42,91,0.06)] bg-gradient-to-b from-[#dce8fd] via-[#e4f2fb] via-[55%] to-[#e6f7f7] px-[16px] pt-[24px] pb-[16px] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] select-none motion-reduce:transition-none dark:border-sidebar-border dark:bg-sidebar dark:bg-none",
        collapsed ? "w-[76px]" : "w-[248px]"
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          "relative w-full shrink-0 overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          collapsed ? "h-[96px]" : "h-[60px]"
        )}
      >
        <div
          onClick={() => router.visit("/")}
          className={cn(
            "absolute top-0 left-[8px] size-[40px] cursor-pointer overflow-clip transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            collapsed ? "translate-x-[-6px] translate-y-[36px]" : "translate-x-0 translate-y-0"
          )}
          title="MSWD · UIS Dashboard"
        >
          <img
            alt="ZCMC Logo"
            className="block size-full object-contain"
            src="/zcmc-logo.png"
          />
        </div>

        <div
          className={cn(
            "absolute top-0 right-[40px] left-[60px] flex h-[40px] flex-col items-start justify-center overflow-hidden transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
            collapsed
              ? "pointer-events-none -translate-x-2 opacity-0"
              : "translate-x-0 opacity-100 delay-75"
          )}
        >
          <p className="w-full truncate text-[16px] leading-tight font-extrabold tracking-[-0.2px] whitespace-nowrap text-[#0c2a5b] dark:text-sidebar-foreground">
            MSWD · UIS
          </p>
          <p className="w-full truncate text-[12px] leading-tight font-medium whitespace-nowrap text-[#5b6678] dark:text-muted-foreground">
            Case management
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className={cn(
            "absolute top-[8px] right-[8px] size-[24px] cursor-pointer rounded-md transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-black/5 motion-reduce:transition-none dark:hover:bg-white/10",
            collapsed ? "translate-x-[-2px] translate-y-[-8px]" : "translate-x-0 translate-y-0"
          )}
        >
          <img
            alt="Menu"
            className="absolute inset-0 block size-full max-w-none dark:brightness-0 dark:invert"
            src="/images/dashboard/icon-menu.svg"
          />
        </button>
      </div>

      {/* CASEWORK / CW Section */}
      <div className="w-full shrink-0 px-[12px] pt-[8px] pb-[6px]">
        <div className="relative h-[16px] overflow-hidden">
          <p
            className={cn(
              "absolute inset-0 text-[11px] leading-normal font-bold tracking-[1px] whitespace-nowrap text-[#5b6678] uppercase transition-opacity duration-200 motion-reduce:transition-none dark:text-muted-foreground",
              collapsed ? "opacity-100 delay-75" : "pointer-events-none opacity-0"
            )}
          >
            CW
          </p>
          <p
            className={cn(
              "absolute inset-0 text-[11px] leading-normal font-bold tracking-[1px] whitespace-nowrap text-[#5b6678] uppercase transition-[opacity,transform] duration-200 motion-reduce:transition-none dark:text-muted-foreground",
              collapsed
                ? "pointer-events-none -translate-x-1 opacity-0"
                : "translate-x-0 opacity-100 delay-75"
            )}
          >
            CASEWORK
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => router.visit("/")}
        title="Dashboard"
        className={cn(
          "flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[12px] overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-200",
          isDashboardActive
            ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
            : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
        )}
      >
        <SpaceDashboardIcon
          className={
            isDashboardActive
              ? "text-[#1f5fd6] dark:text-sidebar-primary"
              : "text-[#0c2a5b] dark:text-sidebar-foreground"
          }
        />
        <span
          className={cn(
            "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
            collapsed
              ? "pointer-events-none -translate-x-1.5 opacity-0"
              : "translate-x-0 opacity-100 delay-75",
            isDashboardActive
              ? "text-[#1f5fd6] dark:text-sidebar-primary"
              : "text-[#0c2a5b] dark:text-sidebar-foreground"
          )}
        >
          Dashboard
        </span>
      </button>

      {(canViewCases || canViewPatients) && (
        <button
          type="button"
          onClick={handleOpenPatientCases}
          title="Patient Cases"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[12px] overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-200",
            isCasesActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <FolderSharedIcon
            className={
              isCasesActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            }
          />
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none -translate-x-1.5 opacity-0"
                : "translate-x-0 opacity-100 delay-75",
              isCasesActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            Patient Cases
          </span>
        </button>
      )}

      {/* OVERSIGHT / OS Section */}
      <div className="w-full shrink-0 px-[12px] pt-[16px] pb-[6px]">
        <div className="relative h-[16px] overflow-hidden">
          <p
            className={cn(
              "absolute inset-0 text-[11px] leading-normal font-bold tracking-[1px] whitespace-nowrap text-[#5b6678] uppercase transition-opacity duration-200 motion-reduce:transition-none dark:text-muted-foreground",
              collapsed ? "opacity-100 delay-75" : "pointer-events-none opacity-0"
            )}
          >
            OS
          </p>
          <p
            className={cn(
              "absolute inset-0 text-[11px] leading-normal font-bold tracking-[1px] whitespace-nowrap text-[#5b6678] uppercase transition-[opacity,transform] duration-200 motion-reduce:transition-none dark:text-muted-foreground",
              collapsed
                ? "pointer-events-none -translate-x-1 opacity-0"
                : "translate-x-0 opacity-100 delay-75"
            )}
          >
            OVERSIGHT
          </p>
        </div>
      </div>

      {canManageQueue && (
        <button
          type="button"
          onClick={() => router.visit("/queue")}
          title="Queue"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            collapsed ? "gap-0" : "gap-[12px]",
            isQueueActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <span
            className={cn(
              "shrink-0 transition-[margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              collapsed && "mr-[-6px]"
            )}
          >
            <QueueIcon
              className={
                isQueueActive
                  ? "text-[#1f5fd6] dark:text-sidebar-primary"
                  : "text-[#0c2a5b] dark:text-sidebar-foreground"
              }
            />
          </span>
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform,max-width] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none max-w-0 -translate-x-1.5 opacity-0"
                : "max-w-[160px] flex-1 translate-x-0 opacity-100 delay-75",
              isQueueActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            Queue
          </span>
        </button>
      )}

      {canApprove && (
        <button
          type="button"
          onClick={() => router.visit("/approvals")}
          title="Approvals"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            collapsed ? "gap-0" : "gap-[12px]",
            isApprovalsActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <span
            className={cn(
              "shrink-0 transition-[margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              collapsed && "mr-[-6px]"
            )}
          >
            <ApprovalIcon
              className={
                isApprovalsActive
                  ? "text-[#1f5fd6] dark:text-sidebar-primary"
                  : "text-[#0c2a5b] dark:text-sidebar-foreground"
              }
            />
          </span>
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform,max-width] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none max-w-0 -translate-x-1.5 opacity-0"
                : "max-w-[160px] flex-1 translate-x-0 opacity-100 delay-75",
              isApprovalsActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            Approvals
          </span>
          {pendingApprovalsCount > 0 && (
            <span className="relative flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-full bg-[#d7263d] px-[7.33px] text-[12px] leading-[22px] font-bold text-white transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
              {pendingApprovalsCount}
            </span>
          )}
        </button>
      )}

      {canViewReports && (
        <button
          type="button"
          onClick={() => router.visit("/reports/social-cases")}
          title="Reports"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[12px] overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-200",
            isReportsActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <BarChartIcon
            className={
              isReportsActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            }
          />
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none -translate-x-1.5 opacity-0"
                : "translate-x-0 opacity-100 delay-75",
              isReportsActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            Reports
          </span>
        </button>
      )}

      {canManageDar && (
        <button
          type="button"
          onClick={() => router.visit("/dar")}
          title="DAR"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[12px] overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-200",
            isDarActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <span className="relative flex size-[22px] shrink-0 items-center justify-center">
            <img
              alt=""
              className="block size-full max-w-none dark:brightness-0 dark:invert"
              src="/images/dashboard/icon-dar.svg"
            />
          </span>
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none -translate-x-1.5 opacity-0"
                : "translate-x-0 opacity-100 delay-75",
              isDarActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            DAR
          </span>
        </button>
      )}

      {canViewAudit && (
        <button
          type="button"
          onClick={() => router.visit("/audit")}
          title="Audit"
          className={cn(
            "flex h-[44px] w-full shrink-0 cursor-pointer items-center gap-[12px] overflow-hidden rounded-[12px] px-[12px] text-left transition-all duration-200",
            isAuditActive
              ? "bg-white text-[#1f5fd6] shadow-[0px_1px_1px_rgba(12,42,91,0.06),0px_6px_8px_rgba(12,42,91,0.08)] dark:bg-sidebar-accent dark:text-sidebar-primary dark:shadow-none"
              : "text-[#0c2a5b] hover:bg-white/50 dark:text-sidebar-foreground dark:hover:bg-sidebar-accent/60"
          )}
        >
          <span className="relative flex size-[22px] shrink-0 items-center justify-center">
            <img
              alt=""
              className="block size-full max-w-none dark:brightness-0 dark:invert"
              src="/images/dashboard/icon-audit.svg"
            />
          </span>
          <span
            className={cn(
              "min-w-0 truncate text-[14px] font-semibold whitespace-nowrap transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
              collapsed
                ? "pointer-events-none -translate-x-1.5 opacity-0"
                : "translate-x-0 opacity-100 delay-75",
              isAuditActive
                ? "text-[#1f5fd6] dark:text-sidebar-primary"
                : "text-[#0c2a5b] dark:text-sidebar-foreground"
            )}
          >
            Audit
          </span>
        </button>
      )}

      <div className="min-h-px flex-1" />

      {/* Bottom User Card */}
      <div
        className={cn(
          "flex w-full shrink-0 items-center overflow-hidden rounded-[14px] border border-[rgba(255,255,255,0.9)] bg-[rgba(255,255,255,0.72)] transition-[padding,gap] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-sidebar-border dark:bg-card/80",
          collapsed ? "gap-0 p-[2px]" : "gap-[12px] p-[13px]"
        )}
      >
        <div
          onClick={() => {
            if (collapsed) logout()
          }}
          title={collapsed ? `${displayName} (Click to sign out)` : displayName}
          className={cn(
            "flex size-[38px] shrink-0 items-center justify-center rounded-[19px] bg-[#0c2a5b] text-[13px] font-bold text-white dark:bg-sidebar-primary dark:text-sidebar-primary-foreground",
            collapsed && "cursor-pointer"
          )}
        >
          {initials}
        </div>
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col items-start overflow-hidden transition-[opacity,transform,max-width] duration-200 ease-out motion-reduce:transition-none",
            collapsed
              ? "pointer-events-none max-w-0 -translate-x-2 opacity-0"
              : "max-w-[160px] translate-x-0 opacity-100 delay-75"
          )}
        >
          <p className="w-full truncate text-[13px] leading-tight font-bold whitespace-nowrap text-[#0c2a5b] dark:text-sidebar-foreground">
            {displayName}
          </p>
          <p className="w-full truncate text-[12px] leading-tight font-normal whitespace-nowrap text-[#5b6678] dark:text-muted-foreground">
            {displayRole}
          </p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          disabled={isLoggingOut}
          title="Sign out"
          tabIndex={collapsed ? -1 : 0}
          aria-hidden={collapsed}
          className={cn(
            "flex h-[36px] shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[10px] text-[#5b6678] transition-[opacity,width,background-color,color] duration-200 hover:bg-black/5 hover:text-[#0c2a5b] disabled:opacity-50 motion-reduce:transition-none dark:text-muted-foreground dark:hover:bg-white/10 dark:hover:text-sidebar-foreground",
            collapsed ? "pointer-events-none w-0 opacity-0" : "w-[36px] opacity-100 delay-75"
          )}
        >
          <LogoutIcon />
        </button>
      </div>
    </aside>
  )
}
