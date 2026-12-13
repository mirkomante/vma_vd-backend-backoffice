'use client'

import type { ReactNode } from 'react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

type MenuDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  pending?: boolean
  hideCancel?: boolean
  actionError?: {
    title: string
    description: string
  }
  onConfirm: () => void | Promise<void>
}

export function MenuDeleteDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Elimina',
  cancelLabel = 'Indietro',
  destructive = true,
  pending = false,
  hideCancel = false,
  actionError,
  onConfirm,
}: MenuDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {actionError ? (
          <Alert variant="destructive" role="alert">
            <AlertTitle>{actionError.title}</AlertTitle>
            <AlertDescription>{actionError.description}</AlertDescription>
          </Alert>
        ) : null}
        <AlertDialogFooter>
          {hideCancel ? null : (
            <AlertDialogCancel disabled={pending}>{cancelLabel}</AlertDialogCancel>
          )}
          <AlertDialogAction
            type="button"
            variant={destructive ? 'destructive' : 'default'}
            disabled={pending}
            onClick={() => onConfirm()}
          >
            {pending ? <Spinner className="size-4" aria-hidden /> : null}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

type MenuFormDeleteActionProps = {
  ariaLabel: string
  disabled?: boolean
  onDelete: () => void
}

export function MenuFormDeleteAction({
  ariaLabel,
  disabled = false,
  onDelete,
}: MenuFormDeleteActionProps) {
  return (
    <div className="flex flex-col gap-4 py-4">
      <Separator />
      <Button
        type="button"
        variant="destructive"
        className="w-full md:w-auto"
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={onDelete}
      >
        Elimina
      </Button>
    </div>
  )
}
