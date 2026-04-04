import type { PlannerResult } from './types'

export function extractJsonObject(raw: string): string {
  const t = raw.trim()
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/im.exec(t)
  if (fence) return fence[1].trim()
  const start = t.indexOf('{')
  const end = t.lastIndexOf('}')
  if (start >= 0 && end > start) return t.slice(start, end + 1)
  return t
}

function asNonEmptyString(v: unknown, fallback: string): string {
  if (typeof v === 'string' && v.trim()) return v.trim()
  return fallback
}

function asStringArray(v: unknown, max: number): string[] {
  if (!Array.isArray(v)) return []
  return v
    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    .map((s) => s.trim())
    .slice(0, max)
}

export function parsePlannerJson(text: string): PlannerResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(extractJsonObject(text))
  } catch {
    throw new Error('Planner returned invalid JSON.')
  }

  if (!parsed || typeof parsed !== 'object') throw new Error('Planner JSON was not an object.')

  const o = parsed as Record<string, unknown>
  const c = (o.classification && typeof o.classification === 'object' ? o.classification : {}) as Record<
    string,
    unknown
  >
  const p = (o.parsed && typeof o.parsed === 'object' ? o.parsed : {}) as Record<string, unknown>

  const classification = {
    offeringType: asNonEmptyString(c.offeringType, 'Unspecified offering'),
    businessModel: asNonEmptyString(c.businessModel, 'Unspecified model'),
    geography: asNonEmptyString(c.geography, 'Unspecified geography'),
    stage: asNonEmptyString(c.stage, 'Pure idea'),
  }

  let chips = asStringArray(o.classificationChips, 8)
  if (chips.length < 3) {
    chips = [
      classification.offeringType,
      classification.businessModel,
      classification.geography,
      classification.stage,
    ].filter((s, i, a) => s && a.indexOf(s) === i)
  }

  const parsedCore = {
    product: asNonEmptyString(p.product, 'Not specified'),
    customer: asNonEmptyString(p.customer, 'Not specified'),
    problem: asNonEmptyString(p.problem, 'Not specified'),
    distribution: asNonEmptyString(p.distribution, 'Not specified'),
  }

  let parsedSummary = asNonEmptyString(o.parsedSummary, '')
  if (!parsedSummary) {
    parsedSummary = `${parsedCore.product} for ${parsedCore.customer}.`
  }

  let parsedDetailLine = asNonEmptyString(o.parsedDetailLine, '')
  if (!parsedDetailLine) {
    parsedDetailLine = `Customer: ${parsedCore.customer} · Problem: ${parsedCore.problem} · Distribution: ${parsedCore.distribution}`
  }

  let assumptions = asStringArray(o.assumptions, 12)
  if (assumptions.length < 3) {
    assumptions = ['Demand exists at a price the customer will pay', 'You can reach buyers with available channels', 'Delivery or fulfillment is feasible at target scale']
  }

  const rqRaw = Array.isArray(o.researchQuestions) ? o.researchQuestions : []
  const researchQuestions = rqRaw
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const r = item as Record<string, unknown>
      const lens = asNonEmptyString(r.lens, 'Discovery')
      const question = asNonEmptyString(r.question, '')
      if (!question) return null
      return { lens, question }
    })
    .filter((x): x is { lens: string; question: string } => x !== null)
    .slice(0, 16)

  return {
    classification,
    classificationChips: chips.slice(0, 7),
    parsed: parsedCore,
    parsedSummary,
    parsedDetailLine,
    assumptions,
    researchQuestions,
  }
}
