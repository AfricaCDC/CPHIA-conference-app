import { useEffect, useState } from 'react'
import { Award } from 'lucide-react'
import Card from '../../components/ui/Card'
import { LoadState } from '../../components/ui/LoadState'
import ScreenHeader, { Body } from '../../components/ui/ScreenHeader'
import { openProtectedFile } from '../../lib/files'
import { useRegistration } from '../../lib/useParticipant'
import { useAppStore } from '../../store/appStore'

const FALLBACK_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'pt', label: 'Português' },
  { code: 'ar', label: 'العربية' },
  { code: 'sw', label: 'Kiswahili' },
]

/**
 * The certificate of attendance. It appears once the organisers release it after the conference.
 * The delegate picks the language; it starts on the language of their profile.
 */
export default function CertificateScreen() {
  const showToast = useAppStore((state) => state.showToast)
  const { registration, loading, error, reload } = useRegistration()
  const certificate = registration?.certificate
  const languages = certificate?.languages?.length ? certificate.languages : FALLBACK_LANGUAGES
  const [language, setLanguage] = useState(null)
  const [busy, setBusy] = useState(false)
  const chosen = language ?? certificate?.language ?? 'en'
  // Participation for presenters, speakers, committee and project team; attendance for everyone else.
  const label = certificate?.label || 'Certificate of attendance'

  useEffect(() => {
    if (language === null && certificate?.language) setLanguage(certificate.language)
  }, [certificate?.language, language])

  async function open() {
    setBusy(true)
    try {
      await openProtectedFile(`/participant/registrations/${registration.id}/certificate?lang=${encodeURIComponent(chosen)}`, { title: label })
    } catch (err) {
      showToast(err.message, 'info')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ScreenHeader kicker="CPHIA 2026" title={label} back />
      <Body>
        <LoadState loading={loading && !registration} error={error} onRetry={reload}>
          {certificate?.available ? (
            <Card tone="mint">
              <span className="t">Your certificate is ready</span>
              <span className="s">Choose the language you want it in, then open it to save or print.</span>
              <div className="chips light" role="group" aria-label="Certificate language">
                {languages.map((item) => (
                  <button key={item.code} type="button" className="chip" aria-pressed={item.code === chosen} onClick={() => setLanguage(item.code)}>
                    {item.label}
                  </button>
                ))}
              </div>
              <button type="button" className="btn t" disabled={busy} onClick={open}>
                <Award size={16} aria-hidden="true" />{busy ? 'Opening…' : 'Open my certificate'}
              </button>
            </Card>
          ) : (
            <Card>
              <span className="t">Your certificate is not ready yet</span>
              <span className="s">{certificate?.message || 'It appears here once the organisers release certificates after the conference.'}</span>
            </Card>
          )}
        </LoadState>
      </Body>
    </>
  )
}
