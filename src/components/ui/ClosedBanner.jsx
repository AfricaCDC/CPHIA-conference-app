import { Flag } from 'lucide-react'
import { useBrandStore } from '../../store/brandStore'

/** Shown on every screen once the conference has closed. Sign-in, documents and DSA keep working. */
export default function ClosedBanner() {
  const closed = useBrandStore((state) => state.closed)
  if (!closed) return null

  return (
    <div role="status" className="flex items-start gap-2 bg-tertiary px-4 py-2 text-sm text-white">
      <Flag size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      <span>CPHIA 2026 has closed. Thank you for taking part. Your documents and DSA are still here.</span>
    </div>
  )
}
