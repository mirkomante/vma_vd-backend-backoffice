'use client'

import { useLayoutEffect, useRef, type ComponentProps, type KeyboardEvent } from 'react'

import { Textarea } from '@/components/ui/textarea'
import { normalizeMenuName } from '@/lib/app/menuName'

type MenuNameTextareaProps = Omit<ComponentProps<typeof Textarea>, 'onChange' | 'rows' | 'value'> & {
  value: string
  onValueChange: (value: string) => void
}

export function MenuNameTextarea({
  className,
  onKeyDown,
  onValueChange,
  value,
  ...props
}: MenuNameTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return

    textarea.rows = 1
    const styles = window.getComputedStyle(textarea)
    const lineHeight = Number.parseFloat(styles.lineHeight)
    const padding = Number.parseFloat(styles.paddingTop) + Number.parseFloat(styles.paddingBottom)
    const contentHeight = Math.max(0, textarea.scrollHeight - padding)
    textarea.rows = Math.min(3, Math.max(1, Math.ceil(contentHeight / lineHeight)))
  }, [value])

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter') event.preventDefault()
    onKeyDown?.(event)
  }

  return (
    <Textarea
      {...props}
      ref={textareaRef}
      rows={1}
      value={value}
      className={`field-sizing-fixed min-h-11 max-h-24 resize-none overflow-y-auto ${className ?? ''}`}
      onChange={(event) => onValueChange(normalizeMenuName(event.target.value))}
      onKeyDown={handleKeyDown}
    />
  )
}
