
import * as Dialog from '@radix-ui/react-dialog'
import { cva } from 'class-variance-authority'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { X } from 'lucide-react'
import type { ComponentPropsWithRef, ReactNode } from 'react'

const variants = cva('button', { variants: { tone: { primary: 'button-primary', secondary: 'button-secondary', plain: 'button-plain', danger: 'button-danger' } }, defaultVariants: { tone: 'secondary' } })
export function Button({ tone, className, type = 'button', ...props }: ComponentPropsWithRef<'button'> & { tone?: 'primary' | 'secondary' | 'plain' | 'danger' }) {
  return <button type={type} className={twMerge(clsx(variants({ tone }), className))} {...props} />
}
export function Modal({ title, description, children, close }: { title: string; description: string; children: ReactNode; close: () => void }) {
  return <Dialog.Root open onOpenChange={open => { if (!open) close() }}>
    <Dialog.Portal><Dialog.Overlay className="overlay" /><Dialog.Content className="dialog">
      <Dialog.Title>{title}</Dialog.Title><Dialog.Description>{description}</Dialog.Description>
      <Dialog.Close asChild><Button tone="plain" className="dialog-close" aria-label="Đóng"><X size={20} /></Button></Dialog.Close>
      {children}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>
}
