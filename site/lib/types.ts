export type Kind = 'definition' | 'lemma' | 'theorem' | 'start'
export interface ExportedPage { name: string; kind: Kind; statement: string; source: string; file: string; line: number; statementDeps: string[]; proofDeps: string[]; mathlibUses: string[] }
export interface Graph { sourceHash: string; pages: ExportedPage[] }
export interface Prose { lean: string; slug: string; file: string; title: string; area: string; approved: boolean; statement: string; why: string; proof?: string }
/** `statement` is the prose statement; the Lean one is part of `source`. */
export interface Page extends ExportedPage, Omit<Prose, 'lean' | 'file'> { usedBy: string[] }
export interface Problem { file?: string; message: string }
