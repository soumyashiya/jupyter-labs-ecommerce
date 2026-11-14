import { useRef, useState } from 'react'
import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'

const POSTER = '/videos/dna-video-poster.webp'
const SRC = '/videos/dna-video.mp4'

/**
 * "Inside the lab" — the video band.
 *
 * Centred heading and standfirst over a wide video with a single round play
 * button, reproducing the reference design's closing video section. This and
 * the loading spinner are the only circles on the site; a play affordance is
 * one of the few shapes that genuinely has to be round to be read as a play
 * affordance.
 *
 * Click-to-play rather than autoplay. The poster paints immediately and the
 * video file is not fetched until the visitor asks for it — `preload="none"`
 * plus a `<source>` that is only mounted after the first click, so a visitor
 * who scrolls past spends nothing on it. Autoplaying a second large video on a
 * page that already has one in the closing CTA would be the single heaviest
 * thing here.
 *
 * Once started, the native controls take over, so there is no custom transport
 * to keep accessible — the browser's own is already keyboard-operable.
 */
export default function Journey() {
  const [playing, setPlaying] = useState(false)
  const video = useRef<HTMLVideoElement>(null)

  function start() {
    setPlaying(true)
    // The <source> mounts in the same render, so wait a tick before asking the
    // element to play or it has nothing loaded to play yet.
    requestAnimationFrame(() => void video.current?.play().catch(() => {}))
  }

  return (
    <section id="journey" className="section-pad relative bg-bg">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <SplitReveal as="h2" className="type-section font-display uppercase text-ink">
            Inside the lab.
          </SplitReveal>
          <Reveal delay={0.1}>
            <p className="mx-auto mt-2 max-w-lg text-[16px] leading-[1.4] text-muted text-pretty">
              A brief look at how every compound is sourced, formulated and verified before it reaches
              your bench.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.16} className="mt-10">
          <div className="relative overflow-hidden bg-ink">
            <video
              ref={video}
              poster={POSTER}
              preload="none"
              playsInline
              controls={playing}
              className="aspect-video w-full object-cover"
            >
              {playing && <source src={SRC} type="video/mp4" />}
            </video>

            {!playing && (
              <button
                type="button"
                onClick={start}
                aria-label="Play the Jupyter Labs lab film"
                className="absolute inset-0 grid place-items-center bg-ink/20 transition-colors duration-300 hover:bg-ink/10"
              >
                <span className="is-round grid h-16 w-16 place-items-center bg-white text-ink transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:scale-105">
                  {/* Nudged right by a pixel — a triangle centred on its
                      bounding box looks off-centre inside a circle. */}
                  <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor" aria-hidden="true" className="ml-1">
                    <path d="M0 0l20 11L0 22V0z" />
                  </svg>
                </span>
              </button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
