import type { PlannerResult } from '@/lib/planner/types'
import type { OrchestratorTab, TabKind } from './types'

export const EXECUTOR_ORCHESTRATOR_SYSTEM = `You are the orchestrator for Step 2 (parallel research agents) of a venture validation workspace.

Given the founder's raw idea and the structured Step 1 planner JSON, decide which research lenses deserve their own UI tabs. Lenses run in parallel as separate AI calls.

Rules:
- Output 4–8 tabs. Each tab must be a distinct research angle relevant to THIS idea (not a generic fixed list).
- Use concise tab labels (1–3 words): e.g. "Market", "Economics", "Rules", "Competition", "Distribution", "Community", "Customers".
- Include exactly ONE tab with kind "competition" when the idea has identifiable competitors, substitutes, or incumbents (software, services, or physical). If the idea is so abstract that competition is meaningless, omit competition kind entirely.
- Every tab needs a unique slug id: lowercase a-z0-9 and hyphens only.

Return JSON ONLY (no markdown):
{ "tabs": [ { "id": "market", "label": "Market", "kind": "general" | "competition" } ] }`

export function buildOrchestratorUserMessage(idea: string, planner: PlannerResult): string {
  return `Idea:\n"""${idea.trim()}"""\n\nStep 1 planner JSON:\n${JSON.stringify(planner)}`
}

export function lensSystemPrompt(kind: TabKind): string {
  const competitionExtra =
    kind === 'competition'
      ? `

COMPETITION LENS (required extras):
- Populate "competitors" with 4–10 specific named companies or products users would actually compare or buy instead.
- For EACH competitor include:
  - "fundingStage": e.g. Bootstrapped, Seed, Series A/B/C/D+, Public, PE-backed, Unknown (best effort from general knowledge; if unsure use Unknown).
  - "investors": array of notable investors or "—" style unknown; use [] if not applicable (e.g. public company).
  - "notes": optional short analyst note.
- Prefer real names; if region-specific, say so in notes.`
      : ''

  return `You are one parallel research agent for Step 2. You receive the founder idea, Step 1 planner JSON, and your tab label + id.

Produce credible, idea-specific synthesis (not generic platitudes). You may simulate quantitative scores as directional estimates clearly labeled as modeled (not live data).

Return JSON ONLY (no markdown). Schema:
{
  "summary": string (2–5 sentences),
  "statusDot": "green" | "orange" | "red" (overall confidence / risk tint for UI),
  "signals": [ { "label": string, "value": number 0-100, "tone": "green"|"orange"|"purple"|"red"|"zinc" } ] (3–6 items),
  "chart": CHART_OR_NULL,
  "competitors": [ { "name": string, "fundingStage": string, "investors": string[], "notes"?: string } ]
}

CHART_OR_NULL: either null OR an object with "type" one of:
- "none" (same as null)
- "line": { "type":"line", "title"?, "xLabel"?, "yLabel"?, "series":[{ "name", "color"?, "points":[{ "x": string, "y": number }] }] }
- "bar": { "type":"bar", "title"?, "categories": string[], "series":[{ "name", "color"?, "values": number[] }] }  // values length === categories
- "radar": { "type":"radar", "title"?, "axes": string[], "series":[{ "name", "color"?, "values": number[] }] }  // values length === axes
- "scatter": { "type":"scatter", "title"?, "series":[{ "name", "color"?, "points":[{ "x": number, "y": number, "label"?: string }] }] }
- "pie": { "type":"pie", "title"?, "slices":[{ "name", "value": number, "color"?: string }] }
- "table": { "type":"table", "title"?, "columns": string[], "rows": array of rows matching columns }
- "raw": { "type":"raw", "title"?, "note"?, "payload": object }  // only if nothing else fits

Pick ONE chart that best fits your analysis. Numbers are illustrative.

For kind !== competition, set "competitors" to [].${competitionExtra}`
}

export function buildLensUserMessage(idea: string, planner: PlannerResult, tab: OrchestratorTab): string {
  return `Tab id: ${tab.id}
Tab label: ${tab.label}
Tab kind: ${tab.kind}

Idea:
"""${idea.trim()}"""

Step 1 planner JSON:
${JSON.stringify(planner)}

Respond with the JSON object for this tab only.`
}
