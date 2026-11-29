import { ChevronRight, Facebook, Linkedin, Youtube } from 'lucide-react'
import { openExternal } from '../lib/openExternal'
import { useEventSlug } from '../lib/useParticipant'
import { useRemote } from '../lib/useRemote'

function XIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const SOCIAL_ICONS = {
  facebook: Facebook,
  linkedin: Linkedin,
  x: XIcon,
}

function embedSrc(video) {
  const start = Number(video.start_seconds) > 0 ? `&start=${Math.floor(Number(video.start_seconds))}` : ''
  return `${video.embed_url}?rel=0${start}`
}

/** One ceremony video: title, embedded player and a button to open it on YouTube. */
function CeremonyVideo({ video, fallbackTitle, subscribeUrl, social = [] }) {
  const title = video.title || fallbackTitle

  return (
    <section className="flex flex-col gap-3 px-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-extrabold">{title}</h2>
        {subscribeUrl ? (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-tertiary"
            onClick={() => openExternal(subscribeUrl)}
          >
            <Youtube size={16} aria-hidden="true" />
            Subscribe
          </button>
        ) : null}
      </div>

      <div className="lift overflow-hidden rounded-2xl bg-white">
        <div className="relative aspect-video w-full bg-ink/10">
          <iframe
            title={title}
            src={embedSrc(video)}
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-maroon px-3.5 text-[13px] font-bold text-cream"
            onClick={() => openExternal(video.youtube_url)}
          >
            <Youtube size={16} aria-hidden="true" />
            Watch on YouTube
          </button>
          {social.map((link) => {
            const Icon = SOCIAL_ICONS[link.key] || null
            return (
              <button
                key={link.key}
                type="button"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-tertiary/25 px-3 text-[13px] font-bold text-tertiary"
                onClick={() => openExternal(link.url)}
                aria-label={link.label}
              >
                {Icon ? <Icon size={15} /> : null}
                {link.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/**
 * The opening ceremony video, then the closing ceremony video, with subscribe / social links.
 * Both are set from Comms → Mobile app, including where each video starts playing.
 */
export default function OpeningCeremonyCard() {
  const slug = useEventSlug()
  const { data } = useRemote(`/events/${encodeURIComponent(slug)}/mobile-home`)
  const opening = data?.data?.opening_ceremony
  const closing = data?.data?.closing_ceremony
  // Every recording of the conference: the Africa CDC channel, searched for the event's name.
  const allVideos = data?.data?.all_videos
  if (!opening?.embed_url && !closing?.embed_url && !allVideos?.url) return null

  return (
    <>
      {opening?.embed_url && (
        <CeremonyVideo
          video={opening}
          fallbackTitle="Opening ceremony"
          subscribeUrl={opening.subscribe_url}
          social={Array.isArray(opening.social) ? opening.social : []}
        />
      )}
      {closing?.embed_url && <CeremonyVideo video={closing} fallbackTitle="Closing ceremony" />}
      {allVideos?.url && (
        <section className="px-4">
          <button
            type="button"
            className="lift flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left"
            onClick={() => openExternal(allVideos.url)}
          >
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-maroon text-cream">
              <Youtube size={20} aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[16px] font-extrabold">{allVideos.label || 'All videos on YouTube'}</span>
              <span className="text-[13px] text-muted">Sessions and highlights on the Africa CDC channel</span>
            </span>
            <ChevronRight size={18} className="shrink-0 opacity-60" aria-hidden="true" />
          </button>
        </section>
      )}
    </>
  )
}
