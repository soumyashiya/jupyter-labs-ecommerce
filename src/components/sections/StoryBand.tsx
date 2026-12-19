import type { ReactNode } from 'react'
import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import { responsive } from '../../lib/responsiveImage'

interface Props {
  id?: string
  image: string
  alt: string
  /** Which half of the band carries the copy. The photograph takes the other. */
  copy: 'left' | 'right'
  /**
   * Background for a panel band. Defaults to the page surface, which is what
   * the reference uses; pass a colour only when the artwork has a flat half of
   * its own to continue. Ignored on a gradient band.
   */
  tint?: string
  /**
   * 'panel'    — a contained row on a flat surface: copy one side, a square
   *              photograph the other, with real air above and below it. The
   *              reference's `image_with_text`.
   * 'gradient' — the pink → purple band, edge to edge, the photograph filling
   *              its half completely. The reference's `usps_and_img`.
   *
   * The two are deliberately different shapes, not one shape in two colours:
   * the gradient is loud and full-bleed, the panel is quiet and inset, and
   * alternating them is what gives the page its rhythm.
   */
  tone?: 'panel' | 'gradient'
  /** `object-position` for the photograph. */
  focus?: string
  eyebrow: string
  title: string
  children: ReactNode
}

/**
 * The story band — the About page's repeating unit, built to the reference
 * design's two image-and-text sections.
 *
 * The panel band is measured from the reference: at a 1440 viewport its row is
 * 995px tall, of which the photograph is a 794px square sitting 41% across and
 * stopping just short of the container's right edge, with ~100px of surface
 * above and below it. That air is the whole effect. An earlier build ran the
 * photograph edge to edge and let the copy set the height, which collapsed the
 * band to half the size and made it read as a strip rather than a chapter.
 *
 * A square is also the only ratio that holds at both ends of the grid: the copy
 * column grows with its content, and a square photograph beside it stays the
 * same shape at every width instead of stretching toward a letterbox.
 *
 * Below lg both tones stack — photograph, then copy — because a half each of a
 * phone screen is nothing.
 */
export default function StoryBand({
  id,
  image,
  alt,
  copy,
  tint,
  tone = 'panel',
  focus,
  eyebrow,
  title,
  children,
}: Props) {
  const photoLeft = copy === 'right'
  const grad = tone === 'gradient'

  const block = (
    <div className={grad ? '' : 'max-w-[32rem]'}>
      <Reveal>
        <p className={`eyebrow ${grad ? '!text-white/70' : '!text-ink/55'}`}>{eyebrow}</p>
      </Reveal>

      <SplitReveal
        as="h2"
        delay={0.08}
        className={`type-section mt-1.5 font-display uppercase ${grad ? 'text-white' : 'text-ink'}`}
      >
        {title}
      </SplitReveal>

      {children}
    </div>
  )

  // The gradient band: full-bleed, split down the middle, the photograph
  // filling its half with no margin anywhere.
  if (grad) {
    return (
      <section id={id} className="grad-band text-white">
        <div className="grid lg:grid-cols-2">
          <div className={`relative aspect-[5/4] sm:aspect-[2/1] lg:aspect-auto ${photoLeft ? '' : 'lg:order-2'}`}>
            <img
              src={image}
              {...responsive(image, '(min-width: 1024px) 50vw, 100vw')}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: focus ?? (photoLeft ? 'left center' : 'right center') }}
            />
          </div>

          <div
            className={`flex items-center px-5 py-12 xs:px-6 sm:px-8 lg:px-12 lg:py-20 xl:px-16 ${
              photoLeft ? '' : 'lg:order-1'
            }`}
          >
            <div className="max-w-[34rem]">{block}</div>
          </div>
        </div>
      </section>
    )
  }

  // The panel band: contained, copy and a square photograph on one row, the
  // square setting the height and the padding giving it room to breathe.
  return (
    <section id={id} style={{ backgroundColor: tint ?? 'var(--color-bg)' }}>
      <div className="container-x grid items-center gap-6 py-10 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.42fr)] lg:gap-14 lg:py-16">
        {/* The photograph leads on a phone whichever side it takes on desktop:
            a heading with nothing under it but more heading is a worse first
            screen than the picture the section is about. */}
        <div className={`order-2 ${photoLeft ? 'lg:order-2' : 'lg:order-1'}`}>{block}</div>

        <div className={`order-1 ${photoLeft ? 'lg:order-1' : 'lg:order-2'}`}>
          <Reveal delay={0.12} className="img-ph">
            <img
              src={image}
              {...responsive(image, '(min-width: 1024px) 56vw, 92vw')}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover sm:aspect-square"
              style={{ objectPosition: focus ?? 'center' }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
