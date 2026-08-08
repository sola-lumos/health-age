import type { ReactNode } from 'react'

type NoticeVariant = 'error' | 'warning' | 'info'

interface NoticeBarProps {
  variant?: NoticeVariant
  role?: 'alert' | 'status'
  children: ReactNode
}

const variantClass: Record<NoticeVariant, string> = {
  error: 'notice notice-error',
  warning: 'notice notice-warning',
  info: 'notice',
}

export function NoticeBar({
  variant = 'info',
  role = 'status',
  children,
}: NoticeBarProps) {
  return (
    <div className={variantClass[variant]} role={role}>
      {children}
    </div>
  )
}
