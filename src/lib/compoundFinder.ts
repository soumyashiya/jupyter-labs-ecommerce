import { PRODUCTS } from './content'

/**
 * Guided finder for the reference-standard catalogue.
 *
 * This is the Jupyter Labs equivalent of a consumer "find your routine" quiz,
 * with one deliberate change of subject: it asks about the RESEARCH, never about
 * the person asking.
 *
 * A symptom-to-regimen quiz ("what are your goals — energy, recovery, weight?")
 * is the wrong shape for this catalogue. Every product here is supplied strictly
 * for laboratory research use and says so in its own copy — "not for human or
 * veterinary use" — so a flow that recommends a personal routine would
 * contradict the product data it is built from and reframe research materials as
 * consumables. The questions below are about research area, study model and
 * whether the work needs one standard or a comparison set, which is what
 * actually distinguishes these six SKUs from each other.
 *
 * Every mapping is traceable to a real field in content.ts — the `matches` lists
 * cite the product's own `category` and `applications` entries. Nothing here
 * asserts a property a product does not already claim about itself.
 */

export type ProductId = (typeof PRODUCTS)[number]['id']

export interface Option {
  value: string
  label: string
  /** Shown under the label; plain description of the option, not a claim. */
  hint?: string
  /** Product ids this option points at, justified by the product's own data. */
  matches: readonly ProductId[]
}

export interface Question {
  id: 'area' | 'model' | 'scope'
  legend: string
  help: string
  options: readonly Option[]
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'area',
    legend: 'Which research area is the work in?',
    help: 'The same five areas the catalogue is organised by.',
    options: [
      {
        value: 'metabolic',
        label: 'Metabolic',
        hint: 'Receptor-signalling and metabolic-pathway assays',
        // RESEARCH_AREAS "Metabolic" → triple/dual agonists.
        matches: ['retatrutide-20', 'retatrutide', 'tirzepatide'],
      },
      {
        value: 'cellular',
        label: 'Cellular',
        hint: 'Mitochondrial energetics, enzyme activity, redox balance',
        // RESEARCH_AREAS "Cellular" → coenzyme reference material.
        matches: ['nad-plus'],
      },
      {
        value: 'skin-hair',
        label: 'Skin & Hair',
        hint: 'Collagen, matrix-remodelling and dermal assay models',
        // RESEARCH_AREAS "Skin & Hair" → copper-tripeptide reference material.
        matches: ['glow'],
      },
      {
        value: 'recovery',
        label: 'Recovery',
        hint: 'Actin-binding, cell-migration and angiogenesis models',
        matches: ['bpc-157'],
      },
      {
        value: 'formulation',
        label: 'Formulation',
        hint: 'Reconstitution and comparative stability study',
        matches: ['glow', 'tirzepatide'],
      },
      {
        value: 'unsure',
        label: 'Not sure yet',
        hint: 'Show the full catalogue and let the next answers narrow it',
        // Deliberately neutral — scores nothing, so questions 2 and 3 decide.
        matches: [],
      },
    ],
  },
  {
    id: 'model',
    legend: 'What does the study involve?',
    help: 'Taken from the applications each compound is supplied for.',
    options: [
      {
        value: 'receptor',
        label: 'Receptor signalling or binding affinity',
        // applications: "Receptor-signalling investigations",
        // "Receptor-binding affinity investigations".
        matches: ['retatrutide-20', 'retatrutide', 'tirzepatide'],
      },
      {
        value: 'comparative',
        label: 'Comparing two or more compounds',
        // applications: "Comparative triple- vs. dual-agonist studies",
        // "GLP-1 vs. dual-agonist comparative studies",
        // "Comparative copper-peptide studies".
        matches: ['retatrutide', 'tirzepatide', 'glow'],
      },
      {
        value: 'stability',
        label: 'Stability or degradation over time',
        // applications: "Comparative peptide-stability research",
        // "56-day stability-window evaluation".
        matches: ['bpc-157', 'retatrutide'],
      },
      {
        value: 'method',
        label: 'Method development / HPLC reference',
        // applications: "Reference standard for HPLC method development" and
        // "Method-development reference standard".
        matches: ['bpc-157', 'tirzepatide', 'glow', 'nad-plus'],
      },
      {
        value: 'enzyme',
        label: 'Enzyme activity or redox balance',
        // applications: "Sirtuin / PARP enzyme-activity assays",
        // "Comparative redox-balance research".
        matches: ['nad-plus'],
      },
      {
        value: 'cellmotion',
        label: 'Angiogenesis or cell migration',
        // applications: "In-vitro angiogenesis and migration assays".
        matches: ['bpc-157'],
      },
    ],
  },
  {
    id: 'scope',
    legend: 'What do you need for it?',
    help: 'This only changes how many matches we show you.',
    options: [
      {
        value: 'single',
        label: 'A single reference standard',
        hint: 'The closest match, with alternates listed underneath',
        matches: [],
      },
      {
        value: 'set',
        label: 'A comparison set',
        hint: 'The top matches side by side, for comparative work',
        matches: [],
      },
    ],
  },
] as const

export type Answers = Partial<Record<Question['id'], string>>

export interface FinderResult {
  /** Ranked products, best first. Never empty — falls back to the catalogue. */
  products: (typeof PRODUCTS)[number][]
  /** True when nothing scored, i.e. these are the catalogue, not a match. */
  isFallback: boolean
  /** How many to feature prominently, from the scope answer. */
  featured: number
}

/** Looks an option up by value, so scoring never hard-codes the option lists. */
function optionFor(questionId: Question['id'], value: string | undefined) {
  if (!value) return undefined
  return QUESTIONS.find((q) => q.id === questionId)?.options.find((o) => o.value === value)
}

/**
 * Scores every product against the answers.
 *
 * Area and model weigh the same — a visitor who picks "cellular" and "enzyme
 * activity" should land on NAD+ decisively, while one whose two answers point in
 * different directions gets both candidates ranked rather than an arbitrary
 * winner. Ties keep catalogue order, which is stable and not alphabetical by
 * accident.
 */
export function resolveFinder(answers: Answers): FinderResult {
  const scores = new Map<string, number>()

  for (const questionId of ['area', 'model'] as const) {
    const option = optionFor(questionId, answers[questionId])
    for (const id of option?.matches ?? []) {
      scores.set(id, (scores.get(id) ?? 0) + 1)
    }
  }

  const ranked = PRODUCTS.filter((p) => (scores.get(p.id) ?? 0) > 0).sort(
    (a, b) => (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0),
  )

  // Nothing matched — say so and show the catalogue, rather than promoting an
  // unrelated compound as if it were a recommendation.
  if (!ranked.length) {
    return { products: [...PRODUCTS], isFallback: true, featured: 1 }
  }

  return {
    products: ranked,
    isFallback: false,
    featured: answers.scope === 'set' ? Math.min(3, ranked.length) : 1,
  }
}
