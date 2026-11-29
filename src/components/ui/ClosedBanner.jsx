import { useState } from 'react'
import { Flag, X } from 'lucide-react'
import { useBrandStore } from '../../store/brandStore'

// The banner is a short goodbye, not a permanent fixture: it goes away two weeks after the
// last day of the conference, or as soon as the delegate closes it on this device.
const SHOW_FOR_DAYS = 14
const DISMISSED_KEY = 'cphia.closedBanner.dismissed'

function wasDismissed() {
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === '1'
  } catch {
    return false
  }
}

function stillRecent(endDate) {
  if (!endDate) return true
  const end = new Date(`${endDate}T23:59:59`)
  if (Number.isNaN(end.getTime())) return true
  return Date.now() <= end.getTime() + SHOW_FOR_DAYS * 24 * 60 * 60 * 1000
}

/** Shown once the conference has closed. Sign-in and documents keep working. It does not mention DSA, which only some delegates get. */
export default function ClosedBanner() {
  const closed = useBrandStore((state) => state.closed)
  const endDate = useBrandStore((state) => state.endDate)
  const [dismissed, setDismissed] = useState(wasDismissed)
  if (!closed || dismissed || !stillRecent(endDate)) return null

  function dismiss() {
    setDismissed(true)
    try {
      window.localStorage.setItem(DISMISSED_KEY, '1')
    } catch {
      // Private mode or blocked storage: it stays hidden until the app is reopened.
    }
  }

  return (
    <div role="status" className="flex items-start gap-2 bg-tertiary px-4 py-2 text-sm text-white">
      <Flag size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span className="min-w-0 flex-1">CPHIA 2026 has closed. Thank you for taking part. Your documents are still here.</span>
      <button type="button" onClick={dismiss} aria-label="Hide this message" className="-mr-1 shrink-0 rounded p-0.5 opacity-80">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
