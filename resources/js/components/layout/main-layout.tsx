import React, { useMemo } from "react"
import { router, usePage } from "@inertiajs/react"
import { Header } from "./header"
import { Sidebar } from "./sidebar"
import { DashboardSidebar } from "@/features/dashboard/components/dashboard-sidebar"
import { usePatients } from "@/features/patients/hooks/use-patients"
import { ServingBar } from "@/features/queue/components/serving-bar"

const HIDE_REGISTRY_SIDEBAR_PREFIXES = [
  "/queue",
  "/approvals",
  "/reports",
  "/dar",
  "/audit",
  "/library",
] as const

function PatientRegistrySidebar() {
  const patientsState = usePatients()

  const filterDateValue = useMemo(() => {
    return patientsState.intakeDate
      ? new Date(patientsState.intakeDate)
      : undefined
  }, [patientsState.intakeDate])

  const handleDateChange = (date?: Date) => {
    if (!date) {
      patientsState.setIntakeDate(undefined)
    } else {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const day = String(date.getDate()).padStart(2, "0")
      patientsState.setIntakeDate(`${year}-${month}-${day}`)
    }
  }

  return (
    <Sidebar
      patients={patientsState.patients}
      selectedPatientId={patientsState.selectedPatientId}
      onSelectPatient={(id) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("last_viewed_patient_id", String(id))
        }
        patientsState.setSelectedPatientId(id)
        router.visit(`/patients/${id}`, {
          preserveState: true,
          preserveScroll: true,
        })
      }}
      page={patientsState.page}
      totalPages={patientsState.totalPages}
      total={patientsState.total}
      onPageChange={patientsState.setPage}
      searchQuery={patientsState.search}
      onSearchChange={patientsState.setSearch}
      filterDate={filterDateValue}
      onDateChange={handleDateChange}
      onClearFilters={patientsState.clearFilters}
    />
  )
}

interface MainLayoutProps {
  children: React.ReactNode
  showRegistrySidebar?: boolean
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  showRegistrySidebar,
}) => {
  const pathname = usePage().url.split("?")[0]
  const isRegistryHiddenRoute = HIDE_REGISTRY_SIDEBAR_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  )
  const shouldShowRegistrySidebar = showRegistrySidebar ?? !isRegistryHiddenRoute

  return (
    <div
      data-node-id="144:539"
      className="flex h-screen w-full overflow-hidden bg-[#f4f7fc] font-sans text-[#0c2a5b] transition-colors duration-200 dark:bg-background dark:text-foreground"
    >
      {/* Far-Left Navigation Rail */}
      <DashboardSidebar defaultCollapsed={shouldShowRegistrySidebar} />

      {/* Patient Registry Column (hidden on Oversight modules) */}
      {shouldShowRegistrySidebar && <PatientRegistrySidebar />}

      {/* Right Workspace Column */}
      <div
        data-node-id="144:693"
        className="flex h-full min-w-0 flex-1 flex-col overflow-hidden"
      >
        <Header />
        <ServingBar />
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  )
}

export default MainLayout
