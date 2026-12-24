import MathMap.Deps

/-! Decides whether a page may be exported: what its proof must not rest on.

The names below are not checked here, because importing mathlib would link it into the exporter.
`Fixture.lean` checks that they exist. -/

open Lean

namespace MathMap

/-- The axioms of Lean's own logic. Any other axiom is an assumption nobody has proved: `sorry`,
a declared `axiom`, or trust in compiled code (`native_decide`). -/
def standardAxioms : Array Name := #[``propext, ``Classical.choice, ``Quot.sound]

/-- The parts of mathlib about limits, topology, analysis and measure. Everything declared in
these modules, or in modules below them, is forbidden. -/
def forbiddenModules : Array Name := #[
  `Mathlib.Analysis, `Mathlib.Data.Analysis, `Mathlib.MeasureTheory, `Mathlib.Order.Filter,
  `Mathlib.Order.LiminfLimsup, `Mathlib.Topology]

/-- Mathlib's notions of bounds, suprema and monotone functions. The pages define their own. -/
def forbiddenConstants : Array Name := #[
  `upperBounds, `lowerBounds, `BddAbove, `BddBelow, `IsLUB, `IsGLB,
  `SupSet, `InfSet, `SupSet.sSup, `InfSet.sInf, `iSup, `iInf, `Real.instSupSet, `Real.instInfSet,
  `Monotone, `Antitone, `StrictMono, `StrictAnti,
  `MonotoneOn, `AntitoneOn, `StrictMonoOn, `StrictAntiOn]

/-- Is `c` itself a forbidden notion? An instance is one only if it is listed by name: which
instance Lean picks for, say, `≤` on `ℝ` is not something the author of a proof chose. -/
def isForbidden (env : Environment) (c : Name) : Bool :=
  forbiddenConstants.contains c ||
    !Meta.isInstanceCore env c && match env.getModuleIdxFor? c with
      | some idx => forbiddenModules.any (·.isPrefixOf env.header.moduleNames[idx]!)
      | none => false

/-- The forbidden notions that the library constant `c` brings in: itself, or else those in its
type. The type matters because a proof can cite a theorem about, say, `StrictMono` without
containing the word. -/
def forbiddenNotions (env : Environment) (c : Name) : Array Name :=
  if isForbidden env c then #[c]
  else if Meta.isInstanceCore env c then #[]
  else match env.find? c with
    | some info => info.type.getUsedConstants.filter (isForbidden env)
    | none => #[]

/-- The constants from outside `MathMap` in the statement and proof of `n`, sorted. Helpers that
are not pages are looked through; other pages are not. -/
def libraryConstants (env : Environment) (n : Name) : Array Name :=
  let pages : NameSet := (getPages env).foldl (fun s (page, _) => s.insert page) {}
  match env.find? n with
  | none => #[]
  | some info =>
    let (seen, _) := info.getUsedConstantsAsSet.foldl (reachedPages.visit env pages) ({}, {})
    sortNames (seen.toArray.filter (!isLocal env ·))

/-- The axioms that `n` depends on, outside `standardAxioms`. -/
def unprovedAxioms (env : Environment) (n : Name) : Array Name :=
  let _ : MonadEnv Id := { getEnv := env, modifyEnv := fun _ => () }
  (collectAxioms (m := Id) n).filter (!standardAxioms.contains ·)

/-- Why page `n` must not be exported, for people to read; empty if it may be. Starting points
may use any library notion, but no unproved axiom. -/
def pageViolations (env : Environment) (n : Name) (kind : PageKind) : Array String :=
  let axioms := (unprovedAxioms env n).map fun a => s!"depends on the unproved axiom `{a}`"
  if kind == .start then axioms
  else axioms ++ (libraryConstants env n).filterMap fun c =>
    let notions := forbiddenNotions env c
    if notions.isEmpty then none
    else if notions == #[c] then some s!"uses the forbidden library notion `{c}`"
    else
      let about := ", ".intercalate (notions.map fun notion => s!"`{notion}`").toList
      some s!"uses `{c}`, which is about the forbidden library notion {about}"

end MathMap
