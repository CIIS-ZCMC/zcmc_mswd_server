import React, { useEffect, useState } from "react"
import { router, usePage } from "@inertiajs/react"
import { Bell, BookOpen, Calendar, Moon, Search, Sun } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useTheme } from "@/providers/theme-provider"
import { usePermission } from "@/features/auth/hooks/use-permission"
import { PatientSearchImportDialog } from "@/features/patients/components/dialogs/patient-search-import-dialog"
import { cn } from "@/lib/utils"

interface HeaderProps {
  /** Optional external search handler (used by MswdDashboard which owns its own dialog). */
  onOpenSearch?: () => void
  /** Optional formatted date label; defaults to the current local date. */
  dateLabel?: string
}

function formatCurrentHeaderDate(): string {
  const now = new Date()
  return now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch, dateLabel }) => {
  const { theme, setTheme } = useTheme()
  const canManageLibrary = usePermission("library.manage")
  const canViewPatients = usePermission("patients.view")
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false)
  const [resolvedDark, setResolvedDark] = useState(false)
  const pageObj = usePage()
  const pathname = pageObj.url.split("?")[0]
  const isLibraryRoute = pathname.startsWith("/library")

  const managesOwnSearchDialog = onOpenSearch === undefined

  useEffect(() => {
    const syncResolvedTheme = () => {
      if (theme === "dark") {
        setResolvedDark(true)
      } else if (theme === "light") {
        setResolvedDark(false)
      } else {
        setResolvedDark(
          window.matchMedia("(prefers-color-scheme: dark)").matches
        )
      }
    }

    syncResolvedTheme()

    if (theme !== "system") return undefined

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    mediaQuery.addEventListener("change", syncResolvedTheme)
    return () => mediaQuery.removeEventListener("change", syncResolvedTheme)
  }, [theme])

  useEffect(() => {
    if (!managesOwnSearchDialog) return undefined

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        if (canViewPatients) {
          setIsSearchDialogOpen((prev) => !prev)
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [canViewPatients, managesOwnSearchDialog])

  const handleOpenSearch = () => {
    if (!canViewPatients) return
    if (onOpenSearch) {
      onOpenSearch()
    } else {
      setIsSearchDialogOpen(true)
    }
  }

  const toggleTheme = () => {
    setTheme(resolvedDark ? "light" : "dark")
  }

  const resolvedDateLabel = dateLabel ?? formatCurrentHeaderDate()

  return (
    <header
      data-node-id="144:1459"
      className="flex h-[76px] w-full shrink-0 items-center justify-between gap-4 border-b border-[#e4e9f2] bg-[#f4f7fc] px-[24px] lg:px-[32px] dark:border-border dark:bg-background"
    >
      {/* Left: Search Pill */}
      <div className="min-w-0 flex-1">
        {canViewPatients && (
          <div className="relative w-full max-w-[400px]">
            <button
              type="button"
              onClick={handleOpenSearch}
              data-node-id="144:695"
              className="flex h-[44px] w-full cursor-pointer items-center gap-[10px] rounded-full border border-[#e4e9f2] bg-white pr-[72px] pl-[46px] text-left transition-colors hover:border-[#1f5fd6]/40 dark:border-border dark:bg-card dark:hover:border-primary/50"
            >
              <span className="min-w-0 flex-1 truncate text-[14px] font-normal text-[#757575] dark:text-muted-foreground">
                Search name, MSWD ID or PhilHealth no.
              </span>
            </button>
            <Search className="pointer-events-none absolute top-1/2 left-[16px] size-[20px] -translate-y-1/2 text-[#5b6678] dark:text-muted-foreground" />
            <span className="pointer-events-none absolute top-1/2 right-[10px] -translate-y-1/2 rounded-[8px] border border-[#e4e9f2] bg-[#f4f7fc] px-[9px] py-px text-[11px] font-semibold text-[#5b6678] dark:border-border dark:bg-muted dark:text-muted-foreground">
              Ctrl K
            </span>

            {managesOwnSearchDialog && (
              <PatientSearchImportDialog
                isOpen={isSearchDialogOpen}
                onClose={() => setIsSearchDialogOpen(false)}
              />
            )}
          </div>
        )}
      </div>

      {/* Right Actions: Date pill, Notification bell, Theme toggle, Library Settings */}
      <div className="flex shrink-0 items-center gap-[10px] sm:gap-[12px]">
        {/* Date Pill */}
        <div
          data-node-id="144:706"
          className="hidden h-[46px] items-center gap-[8px] rounded-full border border-[#e4e9f2] bg-white px-[17px] text-[13px] font-semibold text-[#0c2a5b] sm:flex dark:border-border dark:bg-card dark:text-foreground"
        >
          <Calendar className="size-[18px] text-[#5b6678] dark:text-muted-foreground" />
          <span className="whitespace-nowrap">{resolvedDateLabel}</span>
        </div>

        {/* Notification Bell */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e9f2] bg-white text-[#0c2a5b] transition-colors hover:bg-black/5 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
              />
            }
          >
            <Bell className="size-[20px]" />
            <span className="absolute top-[10px] right-[11px] size-[8px] rounded-full bg-[#d7263d] shadow-[0_0_0_2px_white] dark:shadow-[0_0_0_2px_var(--card)]" />
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip>

        {/* Night / Light Mode Toggle */}
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  resolvedDark ? "Switch to light mode" : "Switch to dark mode"
                }
                data-node-id="144:711"
                className="flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e9f2] bg-white text-[#0c2a5b] transition-colors hover:bg-black/5 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent"
              />
            }
          >
            {resolvedDark ? (
              <Sun className="size-[20px] text-amber-400" />
            ) : (
              <Moon className="size-[20px]" />
            )}
          </TooltipTrigger>
          <TooltipContent>
            {resolvedDark ? "Switch to Light Mode" : "Switch to Night Mode"}
          </TooltipContent>
        </Tooltip>

        {/* Library Settings (Admin / Super Admin only) */}
        {canManageLibrary && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  onClick={() => router.visit("/library")}
                  aria-label="Library Settings"
                  data-node-id="144:714"
                  className={cn(
                    "flex size-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#e4e9f2] bg-white text-[#0c2a5b] transition-colors hover:bg-black/5 dark:border-border dark:bg-card dark:text-foreground dark:hover:bg-accent",
                    isLibraryRoute && "ring-2 ring-[#1f5fd6] dark:ring-primary"
                  )}
                />
              }
            >
              <BookOpen className="size-[20px]" />
            </TooltipTrigger>
            <TooltipContent>Library Settings</TooltipContent>
          </Tooltip>
        )}
      </div>
    </header>
  )
}
