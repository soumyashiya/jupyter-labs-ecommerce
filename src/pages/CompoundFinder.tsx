import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import Heading from '../components/ui/Heading'
import Reveal from '../components/ui/Reveal'
import { useReducedMotion } from '../lib/useReducedMotion'
import { useSeo, SITE_URL } from '../lib/useSeo'
import { QUESTIONS, resolveFinder, type Answers } from '../lib/compoundFinder'

/**
 * Guided compound finder — the Jupyter Labs answer to a "find your routine" flow.
 *
 * Three questions, then a ranked set of real catalogue entries. Everything shown
 * in the results (name, tagline, purity stat, price, image, link) is read
 * straight from PRODUCTS; the finder ranks, it never describes. See
 * lib/compoundFinder.ts for why the questions ask about the research rather than
 * about the visitor.
 */
const EASE = [0.16, 1, 0.3, 1] as const

export default function CompoundFinder() {
  useSeo({
    title: 'Find a Research Compound | Jupyter Labs',
    description:
      'Answer three questions about your research area and study model to find the Jupyter Labs reference standard supplied for that work.',
    path: '/compound-finder',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/compound-finder#webpage`,
      url: `${SITE_URL}/compound-finder`,
      name: 'Find a Research Compound',
      description:
        'Guided finder that matches a research area and study model to Jupyter Labs HPLC-verified reference standards.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
  })

  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const reduced = useReducedMotion()
  const uid = useId()

  const total = QUESTIONS.length
  const done = step >= total
  const result = useMemo(() => (done ? resolveFinder(answers) : null), [done, answers])

  function choose(questionId: (typeof QUESTIONS)[number]['id'], value: string) {
    setAnswers((a) => ({ ...a, [questionId]: value }))
    // Advance on selection — with one choice per question a separate "next"
    // click is a step that never changes the outcome.
    setStep((s) => s + 1)
  }

  function restart() {
    setAnswers({})
    setStep(0)
  }

  const slide = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
        transition: { duration: 0.45, ease: EASE },
      }

  return (
    <>
      <Navbar />
      <main id="main-content" className="pt-28 lg:pt-32">
        <section className="section-pad relative overflow-hidden bg-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 top-0 h-[32rem] w-[32rem] rounded-full bg-accent/10 blur-[150px]"
          />

          <div className="container-x relative">
            <Heading
              as="h1"
              eyebrow="Compound Finder"
              title={'Find the standard\nyour study needs.'}
              hideIntroOnMobile
              intro="Three questions about the research — not about you. We match your area and study model to the reference standards supplied for that work, every one HPLC-verified and documented to the lot."
            />

            {/* ── Progress ── */}
            {/* Wider than the heading's own measure. The heading is prose and
                wants a short line; the options and result cards are a grid and
                left a third of the page empty at max-w-3xl. */}
            <div className="mt-6 max-w-5xl sm:mt-12">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase text-muted">
                  {done ? 'Results' : `Step ${step + 1} of ${total}`}
                </p>
                {(step > 0 || done) && (
                  <button
                    type="button"
                    onClick={() => (done ? setStep(total - 1) : setStep((s) => s - 1))}
                    className="text-sm text-muted underline underline-offset-4 transition-colors hover:text-ink"
                  >
                    Back
                  </button>
                )}
              </div>
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {QUESTIONS.map((q, i) => (
                  <span
                    key={q.id}
                    className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
                      done || i < step ? 'bg-ink' : i === step ? 'bg-accent' : 'bg-line'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 max-w-5xl sm:mt-10">
              <AnimatePresence mode="wait">
                {!done && (
                  <motion.div key={QUESTIONS[step].id} {...slide}>
                    <fieldset className="border-0 p-0">
                      <legend className="font-display text-[clamp(1.4rem,1.1rem+1vw,2rem)] font-medium leading-[1.15] text-ink">
                        {QUESTIONS[step].legend}
                      </legend>
                      <p className="mt-3 text-sm text-muted max-sm:hidden">{QUESTIONS[step].help}</p>

                      {/* Six options stacked one per row run past a phone screen, so a long
                          list goes two-up there and drops the hints — the
                          area names carry the choice on their own. */}
                      <div
                        className={`mt-4 grid gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-3 ${
                          QUESTIONS[step].options.length > 4 ? 'max-sm:grid-cols-2' : ''
                        }`}
                      >
                        {QUESTIONS[step].options.map((opt) => {
                          const id = `${uid}-${QUESTIONS[step].id}-${opt.value}`
                          const selected = answers[QUESTIONS[step].id] === opt.value
                          return (
                            <div key={opt.value} className="relative">
                              {/* A real radio, visually hidden but focusable, so
                                  arrow keys and Space work as they should and the
                                  label association is genuine rather than mimed
                                  with click handlers on a <div>. */}
                              <input
                                type="radio"
                                id={id}
                                name={`${uid}-${QUESTIONS[step].id}`}
                                value={opt.value}
                                checked={selected}
                                onChange={() => choose(QUESTIONS[step].id, opt.value)}
                                className="peer absolute h-0 w-0 opacity-0"
                              />
                              <label
                                htmlFor={id}
                                className="flex h-full cursor-pointer flex-col rounded-2xl border border-line bg-bg px-4 py-3 transition-all duration-400 sm:p-5 hover:border-ink/40 peer-checked:border-ink peer-checked:bg-ink/[0.06] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
                              >
                                <span className="font-display text-base font-medium leading-[1.3] text-ink">
                                  {opt.label}
                                </span>
                                {opt.hint && (
                                  <span className={`mt-1 text-[13px] leading-[1.4] ${QUESTIONS[step].options.length > 4 ? 'max-sm:hidden' : ''} text-muted text-pretty sm:mt-2 sm:text-sm sm:leading-[1.5]`}>
                                    {opt.hint}
                                  </span>
                                )}
                              </label>
                            </div>
                          )
                        })}
                      </div>
                    </fieldset>
                  </motion.div>
                )}

                {/* ── Results ── */}
                {done && result && (
                  <motion.div key="results" {...slide} role="status" aria-live="polite">
                    <h2 className="font-display text-[clamp(1.4rem,1.1rem+1vw,2rem)] font-medium leading-[1.15] text-ink">
                      {result.isFallback
                        ? 'No single match — here is the full catalogue'
                        : result.featured > 1
                          ? 'Your comparison set'
                          : 'Your closest match'}
                    </h2>
                    <p className="mt-3 max-w-xl text-sm leading-[1.55] text-muted text-pretty">
                      {result.isFallback
                        ? 'Those answers do not narrow to a particular standard. Every compound below is HPLC-verified and ships with a batch certificate.'
                        : 'Matched on the applications each standard is supplied for. All are supplied strictly for laboratory research use.'}
                    </p>

                    <ul className="mt-5 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4">
                      {result.products.map((p, i) => {
                        const featured = !result.isFallback && i < result.featured
                        return (
                          <li
                            key={p.id}
                            className={featured ? 'sm:col-span-2' : ''}
                          >
                            <Link
                              to={`/products/${p.slug}`}
                              className={`group flex h-full gap-4 rounded-2xl border bg-bg p-4 transition-all duration-500 sm:gap-5 sm:p-5 ${
                                featured ? 'border-ink/40' : 'border-line'
                              }`}
                            >
                              <span
                                className="shrink-0 self-start overflow-hidden rounded-xl sm:self-auto"
                                style={{ background: p.tint }}
                              >
                                <img
                                  src={p.image}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                  className={`object-contain transition-transform duration-700 group-hover:scale-105 ${
                                    featured ? 'h-20 w-20 sm:h-28 sm:w-28' : 'h-16 w-16 sm:h-20 sm:w-20'
                                  }`}
                                />
                              </span>

                              <span className="flex min-w-0 flex-1 flex-col">
                                {/* Only the top-ranked card is badged. In a
                                    comparison set the next two are featured too
                                    — bigger card, full description — but three
                                    cards all reading "Best match" would be a
                                    contradiction, not emphasis. */}
                                {featured && i === 0 && (
                                  <span className="mb-2 inline-flex w-fit rounded-full bg-ink px-3 py-1 text-[0.71rem] uppercase text-bg">
                                    {result.featured > 1 ? 'Closest match' : 'Best match'}
                                  </span>
                                )}
                                <span className="text-xs uppercase text-muted">
                                  {p.tagline}
                                </span>
                                <span className="mt-1.5 font-display text-lg font-medium leading-[1.2] text-ink">
                                  {p.name}
                                </span>
                                {featured && (
                                  <span className="mt-2 text-sm leading-[1.5] text-muted text-pretty max-sm:line-clamp-2">
                                    {p.desc}
                                  </span>
                                )}
                                <span className="mt-auto flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-3">
                                  <span className="text-sm text-ink">{p.stat}</span>
                                  <span className="text-sm text-ink">${p.price}</span>
                                </span>
                              </span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>

                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10">
                      <button
                        type="button"
                        onClick={restart}
                        className="rounded-full border border-ink px-6 py-3 text-sm text-ink transition-colors duration-500 hover:bg-accent hover:text-bg"
                      >
                        Start again
                      </button>
                      <Link
                        to="/products"
                        className="text-sm text-muted underline underline-offset-4 transition-colors hover:text-ink"
                      >
                        Browse the full catalogue
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Reveal delay={0.1}>
              <p className="mt-8 max-w-3xl border-t border-line pt-5 text-xs sm:mt-14 sm:pt-6 leading-[1.6] text-muted">
                This finder routes you to reference materials by research area and study model. It
                is not advice, and nothing here is supplied for human or veterinary use.
              </p>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
