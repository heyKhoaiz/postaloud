import type { KeyboardEvent } from 'react'

const NEXT = ['ArrowRight', 'ArrowDown']
const PREV = ['ArrowLeft', 'ArrowUp']

/**
 * Arrow keys inside any [role=radiogroup] of the app: move to the next or previous radio and
 * pick it, as native radio buttons do. Put on a wrapper; covers extension pages too.
 */
export function radioKeys(e: KeyboardEvent<HTMLElement>): void {
  const step = NEXT.includes(e.key) ? 1 : PREV.includes(e.key) ? -1 : 0
  const target = e.target as HTMLElement
  if (!step || target.getAttribute('role') !== 'radio') return
  const group = target.closest('[role="radiogroup"]')
  if (!group) return
  const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')).filter((r) => !(r as HTMLButtonElement).disabled)
  const at = radios.indexOf(target)
  if (at < 0 || radios.length < 2) return
  e.preventDefault()
  const next = radios[(at + step + radios.length) % radios.length]
  next.focus()
  next.click()
}
