import { Link } from 'react-router-dom'
import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import Img from '../ui/Img'
import { useRef } from 'react'
import CtaLink from '../ui/CtaLink'
import RailArrows from '../ui/RailArrows'
import { RESEARCH_AREAS } from '../../lib/content'

/** Three is what fits the row without the tiles getting too narrow to read. */
const TILES = RESEARCH_AREAS.slice(0, 3)

/**
 * "Browse by research area" — the category tiles.
 *
 * This is the reference design's `collection_list`: a heading with the catalogue
 * button on its first line, then a row of tiles, each a photograph above a
 * hairline box carrying a title, one line of description and a divided arrow
 * cell on the trailing edge.
 *
 * These are boxed, where the product cards further down are not. That is the
 * rule the reference follows consistently: a border means the card ends in an
 * action, and the arrow cell is that action. Product cards end in a price, so
 * they get no box.
 *
 * Content comes from `RESEARCH_AREAS` in lib/content.ts — the same list the
 * Shop mega-menu and the /research page render, so a visitor entering by
 * research area sees one set of areas wherever they meet them.
 */
export default function CategoryTiles() {
  const rail = useRef<HTMLDivElement>(null)
  return (
    <section id="areas" className="phone-instant section-pad relative bg-bg max-sm:pt-5! lg:py-14">
      <div className="container-x">
        <Heading
          eyebrow="Browse Jupyter Labs"
          title="Shop by research area."
          className="max-sm:gap-0"
          action={
            <CtaLink to="/products" arrow className="max-sm:hidden">
              Shop All
            </CtaLink>
          }
        />

        <div ref={rail} className="m-rail mt-4 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {TILES.map((a, i) => (
            <Reveal key={a.name} delay={i * 0.06} className="h-full">
              <Link to={a.href} className="group flex h-full flex-col focus-visible:outline-offset-4">
                <div className="overflow-hidden bg-section">
                  <Img
                    src={a.img}
                    alt={a.alt}
                    aspectRatio="4/3"
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 76vw"
                    className="w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>

                {/* The box's top border is the rule under the photograph, so the
                    tile reads as one object rather than a picture with a label
                    stuck beneath it. */}
                <div className="flex grow border border-line bg-white transition-[border-color,box-shadow] duration-300 group-hover:border-[#cdb8f6] group-hover:shadow-[0_16px_32px_-20px_rgba(114,76,233,0.45)]">
                  <div className="flex grow flex-col justify-start p-4 sm:px-6 sm:py-5">
                    <h3 className="font-display text-[19px] uppercase leading-[1.2] text-ink sm:text-[22px]">{a.name}</h3>
                    <p className="mt-1.5 text-[14px] leading-[1.4] text-muted line-clamp-2 sm:line-clamp-none sm:text-[15px]">{a.desc}</p>
                  </div>

                  <div
                    aria-hidden="true"
                    className="grid w-12 shrink-0 place-items-center border-l border-line text-ink transition-colors duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff2277_0%,#724ce9_100%)] group-hover:text-white"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 20 20"
                      fill="none"
                      className="transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:translate-x-1"
                    >
                      <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
                    </svg>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Phone only: one row under the tiles — Shop All on the left, the
            swipe arrows on the right — instead of a chip under the title and
            a separate arrow row. */}
        <RailArrows
          target={rail}
          className="mt-5"
          leading={
            <CtaLink to="/products" arrow>
              Shop All
            </CtaLink>
          }
        />
      </div>
    </section>
  )
}
