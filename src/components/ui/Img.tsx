import { useState } from 'react'
import { responsive } from '../../lib/responsiveImage'
import { useInView } from '../../lib/useInView'

interface Props {
  src: string
  alt: string
  className?: string
  /** Shown while loading and if the asset fails outright. */
  fallback?: string
  /** Layout width of the image, for picking the right srcset candidate. */
  sizes?: string
  /** Above-the-fold: load eagerly at high priority instead of lazily. */
  eager?: boolean
  /** Intrinsic ratio (e.g. "16/9") to reserve space and avoid layout shift. */
  aspectRatio?: string
  /**
   * How the image arrives.
   *   'settle' — fades up from scale(1.05). The quiet default, used for cards,
   *              grids and anything that appears several at a time.
   *   'panel'  — a solid panel covering the image fades away while the image
   *              settles from scale(1.2). Reserved for full-bleed banners and
   *              heroes; it is a loud effect and does not survive repetition.
   *   'none'   — no reveal at all, for images that are already behind another
   *              animation.
   */
  reveal?: 'settle' | 'panel' | 'none'
}

/**
 * Image with a reveal on entry and a graceful fallback so the UI never shows a
 * broken asset.
 *
 * Emits a srcset from the generated manifest, so a phone downloads the 640px
 * file rather than the 2048px one. Lazy + async unless `eager` is set, which
 * also raises fetch priority — reserve that for genuinely above-the-fold art.
 *
 * Both reveal modes are ported from the reference design's keyframes. The
 * previous blur-up has been dropped: a blur filter on a large image is an
 * expensive composite, and more to the point this design never blurs anything,
 * it only moves and fades.
 *
 * Note the reveal waits on *both* the image having decoded and the element
 * having been scrolled to. Keying it on load alone made above-the-fold images
 * animate before a visitor could see them; keying it on visibility alone made
 * a slow image snap in at full opacity the instant it decoded.
 */
export default function Img({
  src,
  alt,
  className = '',
  fallback = '#f5f5f4',
  sizes = '100vw',
  eager = false,
  aspectRatio,
  reveal = 'settle',
}: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const { ref, inView } = useInView<HTMLSpanElement>()

  const shown = loaded && (inView || eager)
  const panel = reveal === 'panel'

  return (
    <span
      ref={ref}
      className={`relative block overflow-hidden ${fallback === 'transparent' ? '' : 'img-ph'} ${className}`}
      style={{ background: fallback, aspectRatio }}
    >
      {!failed && (
        <img
          src={src}
          {...responsive(src, sizes)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          /* Has its own reveal below — keeps the global ImageReveal off it. */
          data-reveal="off"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={
            reveal === 'none'
              ? 'h-full w-full object-cover'
              : /* Hidden state is opacity only: a clip-path here stops Chrome's
                   lazy loading from ever fetching the image. The wipe runs as
                   a keyframe (img-wipe, index.css) once it has loaded. */
                `h-full w-full object-cover transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  shown
                    ? `scale-100 opacity-100 ${panel ? '' : 'animate-[img-wipe_1.1s_cubic-bezier(0.16,1,0.3,1)_both]'}`
                    : `opacity-0 ${panel ? 'scale-[1.2]' : 'scale-105'}`
                }`
          }
        />
      )}

      {/* The panel that wipes away to uncover a banner image. Pointer-events
          are off so it never intercepts a click on the image's own link. */}
      {panel && !failed && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-[1] bg-ink max-lg:hidden transition-opacity duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
            shown ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}

      {failed && (
        <span className="absolute inset-0 grid place-items-center bg-line">
          <span className="font-display text-[14px] uppercase text-muted">Jupyter Labs</span>
        </span>
      )}
    </span>
  )
}
