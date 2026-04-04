export type PlannerClassification = {
  offeringType: string
  businessModel: string
  geography: string
  stage: string
}

export type PlannerParsedCore = {
  product: string
  customer: string
  problem: string
  distribution: string
}

export type PlannerResearchQuestion = {
  lens: string
  question: string
}

export type PlannerResult = {
  classification: PlannerClassification
  /** Short labels for UI chips (derive from classification + idea; 3–7 items). */
  classificationChips: string[]
  parsed: PlannerParsedCore
  /** One-sentence distilled pitch. */
  parsedSummary: string
  /** Single line with · separators; include Customer, Problem, Distribution at minimum. */
  parsedDetailLine: string
  assumptions: string[]
  researchQuestions: PlannerResearchQuestion[]
}
