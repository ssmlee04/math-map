export type Kind = 'definition' | 'lemma' | 'theorem' | 'start'
export const KIND_LABEL: Record<Kind, string> = { definition: 'Definition', lemma: 'Lemma', theorem: 'Theorem', start: 'Starting point' }
/** `order` is the page's place among all pages in source order. */
export interface ExportedPage { name: string; kind: Kind; statement: string; source: string; file: string; line: number; order: number; statementDeps: string[]; proofDeps: string[]; mathlibUses: string[] }
export interface Graph { sourceHash: string; pages: ExportedPage[] }
export type ProofHeading = 'Proof' | 'Why we assume this'
/** `proofHeading` is the heading `proof` came from. It is unset on a file that has `proof` under both headings. */
export interface Prose { lean: string; slug: string; file: string; title: string; area: string; approved: boolean; goal: boolean; statement: string; why: string; proof?: string; proofHeading?: ProofHeading }
/** `statement` is the prose statement, `leanStatement` the one exported from Lean. */
export interface Page extends Omit<ExportedPage, 'statement'>, Omit<Prose, 'lean' | 'file' | 'proofHeading'> { leanStatement: string; usedBy: string[] }
export interface Problem { file?: string; message: string }
