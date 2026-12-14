import type { ReactNode } from 'react'
import Navbar from './Navbar'
import Footer from './sections/Footer'

interface Props {
  eyebrow: string
  title: string
  intro?: string
  children: ReactNode
}

/** Shared shell for legal/info pages (privacy, terms, refund, shipping, …). */
export default function PolicyLayout({ eyebrow, title, intro, children }: Props) {
  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-28 lg:pt-32">
        <div className="container-x pb-12 sm:pb-16">
          <div className="max-w-3xl border-b border-line pb-6 sm:pb-8">
            <p className="text-[0.71rem] uppercase text-ink">{eyebrow}</p>
            <h1 className="mt-2 font-display text-[30px] leading-[1.1] text-ink sm:text-4xl sm:leading-normal lg:text-5xl">{title}</h1>
            {intro && <p className="mt-3 max-w-xl text-sm text-muted">{intro}</p>}
          </div>

          <div className="policy-content mt-7 max-w-3xl sm:mt-10">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  )
}

/** Section heading for policy body copy — keep markup minimal, style via `.policy-content`. */
export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-7 sm:mb-10">
      <h2 className="font-display text-[18px] leading-[1.25] text-ink sm:text-xl sm:leading-normal">{title}</h2>
      <div className="mt-2.5 space-y-3 text-sm leading-[1.65] text-muted sm:mt-3 sm:space-y-4 sm:leading-[1.7]">{children}</div>
    </section>
  )
}
