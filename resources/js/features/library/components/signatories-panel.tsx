import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api-client"
import {
  CheckCircle2,
  Loader2,
  PenLine,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react"
import {
  useCreateSignatory,
  useDeleteSignatory,
  useSignatories,
  useUpdateSignatory,
} from "../hooks/use-library"
import type { Signatory } from "../types"
import { SIGNATORY_ROLES } from "../lib/library-tabs"

interface SignatoriesPanelProps {
  canManage: boolean
}

/**
 * Officers printed on MSWD forms. Not a LookupTable: a signatory has a multi-line
 * title and a role, and each role has at most one active officer (the server
 * rejects a second, and the message shows on the Active switch).
 */
export const SignatoriesPanel: React.FC<SignatoriesPanelProps> = ({
  canManage,
}) => {
  const { data: signatories = [], isLoading } = useSignatories()
  const deleteMut = useDeleteSignatory()
  const [editing, setEditing] = useState<Signatory | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Signatory | null>(null)

  const openForm = (item: Signatory | null) => {
    setEditing(item)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-3">
      {canManage && (
        <div className="flex justify-end">
          <Button
            className="h-8 gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold shadow-xs"
            onClick={() => openForm(null)}
          >
            <Plus className="size-3.5" /> Add Signatory
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="border-border/80 hover:bg-transparent">
              <TableHead className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Name
              </TableHead>
              <TableHead className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Title
              </TableHead>
              <TableHead className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                License No.
              </TableHead>
              <TableHead className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Role
              </TableHead>
              <TableHead className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Status
              </TableHead>
              {canManage && (
                <TableHead className="text-right text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Skeleton className="h-10 w-full" />
                </TableCell>
              </TableRow>
            ) : signatories.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No signatories yet. Printed forms leave the approver blank.
                </TableCell>
              </TableRow>
            ) : (
              signatories.map((s) => (
                <TableRow
                  key={s.id}
                  className="group border-border/60 transition-colors hover:bg-muted/30"
                >
                  <TableCell className="font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/10 text-primary">
                        <PenLine className="size-3.5" />
                      </div>
                      <span>{s.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm whitespace-pre-line text-muted-foreground">
                    {s.title || "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {s.licenseNo || "—"}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {s.roleLabel}
                  </TableCell>
                  <TableCell>
                    {s.isActive ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="size-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <XCircle className="size-3.5" />
                        Inactive
                      </span>
                    )}
                  </TableCell>
                  {canManage && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1.5 text-xs font-medium opacity-80 transition-opacity group-hover:opacity-100 hover:opacity-100"
                          aria-label={`Edit ${s.name}`}
                          onClick={() => openForm(s)}
                        >
                          <Pencil className="size-3.5" /> Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 gap-1.5 text-xs font-medium text-destructive opacity-80 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive hover:opacity-100"
                          aria-label={`Delete ${s.name}`}
                          onClick={() => setDeleting(s)}
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {isFormOpen && (
        <SignatoryFormDialog
          signatory={editing}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <AlertDialogContent className="max-w-md p-5">
          <AlertDialogHeader className="space-y-1.5 border-b border-border/60 pb-2.5">
            <AlertDialogTitle className="text-base font-bold text-destructive">
              Delete signatory?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[13px] leading-relaxed text-muted-foreground">
              {deleting?.name} will no longer print on forms. Forms already
              printed are unaffected. To hand over to a new officer, you can
              also just deactivate them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 pt-2.5">
            <AlertDialogCancel className="h-9 rounded-lg px-3.5 text-[13px] font-semibold">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteMut.isPending}
              className="h-9 rounded-lg bg-destructive px-3.5 text-[13px] font-semibold text-white shadow-xs hover:bg-destructive/90"
              onClick={async () => {
                if (!deleting) return
                await deleteMut.mutateAsync(deleting.id)
                setDeleting(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface SignatoryFormDialogProps {
  signatory: Signatory | null
  onClose: () => void
}

const SignatoryFormDialog: React.FC<SignatoryFormDialogProps> = ({
  signatory,
  onClose,
}) => {
  const createMut = useCreateSignatory()
  const updateMut = useUpdateSignatory()
  const [name, setName] = useState(signatory?.name ?? "")
  const [title, setTitle] = useState(signatory?.title ?? "")
  const [licenseNo, setLicenseNo] = useState(signatory?.licenseNo ?? "")
  const [role, setRole] = useState(
    signatory?.role ?? Object.keys(SIGNATORY_ROLES)[0]
  )
  const [isActive, setIsActive] = useState(signatory?.isActive ?? true)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const isSubmitting = createMut.isPending || updateMut.isPending

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setGeneralError(null)
    const input = { name, title, licenseNo, role, isActive }

    try {
      if (signatory) {
        await updateMut.mutateAsync({ id: signatory.id, input })
      } else {
        await createMut.mutateAsync(input)
      }
      onClose()
    } catch (err: unknown) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors)
      } else {
        setGeneralError(
          err instanceof Error ? err.message : "Failed to save the signatory."
        )
      }
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="max-w-md p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader className="space-y-1 border-b border-border/60 pb-2.5">
            <DialogTitle className="text-base font-bold tracking-tight text-foreground">
              {signatory ? "Edit Signatory" : "Add Signatory"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              The name and title print on forms for this role.
            </DialogDescription>
          </DialogHeader>

          {generalError && (
            <Alert variant="destructive" className="py-2.5">
              <AlertDescription className="text-[13px] font-medium">
                {generalError}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="signatory-name"
                className="text-[13px] font-semibold text-foreground"
              >
                Name
              </Label>
              <Input
                id="signatory-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. DR. JUAN DELA CRUZ, MPH"
                required
                className="h-9 rounded-lg px-3 text-[13px] font-medium md:text-[13px]"
              />
              {errors.name && (
                <p className="text-xs font-semibold text-destructive">
                  {errors.name[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="signatory-title"
                className="text-[13px] font-semibold text-foreground"
              >
                Title
              </Label>
              <Textarea
                id="signatory-title"
                rows={2}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. OIC Designate - Chief of Allied Health Professional Services"
                className="min-h-16 rounded-lg px-3 py-2 text-[13px] font-medium md:text-[13px]"
              />
              <p className="text-xs text-muted-foreground">
                Printed under the name. Line breaks are kept.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="signatory-license"
                className="text-[13px] font-semibold text-foreground"
              >
                License No. (optional)
              </Label>
              <Input
                id="signatory-license"
                maxLength={50}
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
                placeholder="e.g. 0010989"
                className="h-9 rounded-lg px-3 text-[13px] font-medium md:text-[13px]"
              />
              {errors.license_no && (
                <p className="text-xs font-semibold text-destructive">
                  {errors.license_no[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="signatory-role"
                className="text-[13px] font-semibold text-foreground"
              >
                Role
              </Label>
              <Select value={role} onValueChange={(v) => v && setRole(v)}>
                <SelectTrigger
                  id="signatory-role"
                  className="h-9 rounded-lg px-3 text-[13px] font-medium md:text-[13px]"
                >
                  <SelectValue>
                    {(value: string | null) =>
                      value ? (SIGNATORY_ROLES[value] ?? value) : "Select role"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SIGNATORY_ROLES).map(([key, label]) => (
                    <SelectItem
                      key={key}
                      value={key}
                      className="py-1.5 text-[13px]"
                    >
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-muted/20 p-3">
              <div className="space-y-0.5">
                <Label
                  htmlFor="signatory-active"
                  className="cursor-pointer text-[13px] font-semibold text-foreground"
                >
                  Active
                </Label>
                <p className="text-xs text-muted-foreground">
                  One active signatory per role.
                </p>
                {errors.is_active && (
                  <p className="mt-1 text-xs font-semibold text-destructive">
                    {errors.is_active[0]}
                  </p>
                )}
              </div>
              <Switch
                id="signatory-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 border-t border-border/60 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-9 rounded-lg px-3.5 text-[13px] font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 gap-1.5 rounded-lg px-4 text-[13px] font-semibold shadow-xs"
            >
              {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
