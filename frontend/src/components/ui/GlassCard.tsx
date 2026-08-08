import type { HTMLAttributes, ReactNode } from 'react'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  as?: 'div' | 'article' | 'section'
}

export function GlassCard({
  children,
  as: Tag = 'div',
  className = '',
  ...rest
}: GlassCardProps) {
  return (
    <Tag className={`glass-card ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  )
}
