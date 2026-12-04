import React from "react"
import { Link } from "@inertiajs/react"
import { Check, Loader2, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { ApiError } from "@/lib/api-client"
import {
  useApproveGuarantee,
  usePendingApprovals,
} from "../hooks/use-approvals"

function money(amount: number): string {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function shortDate(raw: string): string {
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

/**
 * Guarantees at or above the approval amount, waiting for a Head or Supervisor to
 * sign them off. Their Acknowledgement Slips cannot print until they are approved.
 */
export const ApprovalsPage: React.FC = () => {
  const { data, isLoading, isError } = usePendingApprovals()
  const approve = useApproveGuarantee()

  const handleApprove = (id: number, patientName: string) => {
    approve.mutate(id, {
      onSuccess: () =>
        toast.add({
          title: "Guarantee approved",
          description: `${patientName}'s guarantee can now be printed.`,
          type: "success",
        }),
      onError: (err) =>
        toast.add({
          title: "Not approved",
          description:
            err instanceof ApiError
              ? err.firstValidationMessage || err.message
              : "The guarantee could not be approved.",
          type: "error",
        }),
    })
  }

  return (
    <div className="flex-1 space-y-[14px] overflow-y-auto bg-[#f4f7fc] px-[24px] py-[20px] dark:bg-background">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#edf3fe] text-[#1f5fd6] dark:bg-primary/10 dark:text-primary">
            <ShieldCheck className="size-[18px]" />
          </span>
          <h1 className="text-[24px] leading-[31.2px] font-bold tracking-[-0.4px] text-[#0c2a5b] dark:text-foreground">
            Approvals
          </h1>
        </div>
        <p className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
          {data
            ? `Guarantees of ${money(data.threshold)} or more wait here for a sign-off before their letters print.`
            : "Guarantees waiting for a sign-off."}
        </p>
      </div>

      <Card className="rounded-[16px] border border-[#e4e9f2] bg-white py-0 shadow-[0px_1px_1px_rgba(12,42,91,0.04),0px_2px_3px_rgba(12,42,91,0.05)] ring-0 dark:border-border dark:bg-card">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col gap-2 p-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : isError ? (
            <p className="p-6 text-[13px] text-destructive">
              The approvals could not be loaded. Try again shortly.
            </p>
          ) : !data || data.data.length === 0 ? (
            <div className="flex flex-col items-center gap-2 p-10 text-center">
              <ShieldCheck className="size-8 text-[#5b6678] dark:text-muted-foreground" />
              <p className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                Nothing is waiting for approval
              </p>
              <p className="text-[13px] text-[#5b6678] dark:text-muted-foreground">
                New guarantees at or above the amount will show up here.
              </p>
            </div>
          ) : (
            <Table className="text-[13px] [&_td]:px-[14px] [&_td]:py-[10px] [&_th]:px-[14px] [&_th]:text-[13px] [&_th]:font-semibold [&_th]:text-[#5b6678] dark:[&_th]:text-muted-foreground">
              <TableHeader className="bg-[#f4f7fc] dark:bg-muted/40">
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Guarantor</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Recorded by</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Approve</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((row) => {
                  const name = row.patient?.name ?? "Patient"
                  const pending =
                    approve.isPending && approve.variables === row.id

                  return (
                    <TableRow key={row.id}>
                      <TableCell className="text-[15px] font-bold text-[#0c2a5b] dark:text-foreground">
                        {row.patient ? (
                          <Link
                            href={`/patients/${row.patient.id}`}
                            className="text-[#1f5fd6] hover:underline dark:text-primary"
                          >
                            {name}
                          </Link>
                        ) : (
                          name
                        )}
                        {row.patient?.hospitalId != null && (
                          <span className="block text-[12px] font-normal text-[#5b6678] dark:text-muted-foreground">
                            Hosp {row.patient.hospitalId}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{row.guarantor ?? "—"}</TableCell>
                      <TableCell>{row.referenceNo ?? "—"}</TableCell>
                      <TableCell>{shortDate(row.guaranteedOn)}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {money(row.total)}
                      </TableCell>
                      <TableCell>{row.recordedBy ?? "—"}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          className="h-[36px] cursor-pointer gap-[6px] rounded-full bg-[#1f5fd6] px-[14px] text-[13px] font-semibold text-white shadow-[0px_6px_7px_rgba(31,95,214,0.25)] hover:bg-[#1950b8]"
                          disabled={approve.isPending}
                          onClick={() => handleApprove(row.id, name)}
                        >
                          {pending ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Check className="size-4" />
                          )}
                          Approve
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
