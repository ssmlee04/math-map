import MathMap.Deps

/-! Assembles the JSON that the site reads. Run from the directory that holds `MathMap/`. -/

open Lean

namespace MathMap

/-- A page's name as the site shows it, without the `MathMap.` prefix. -/
def shortName (n : Name) : String :=
  (n.replacePrefix `MathMap .anonymous).toString

/-- The axioms of Lean's own logic. Any other axiom is an assumption nobody has proved: `sorry`,
a declared `axiom`, or trust in compiled code (`native_decide`). -/
def standardAxioms : Array Name := #[``propext, ``Classical.choice, ``Quot.sound]

/-- One page's JSON object. Fails if the page depends on an axiom outside `standardAxioms`. -/
def pageJson (n : Name) (kind : PageKind) : MetaM Json := do
  let unproved := (← collectAxioms n).filter (!standardAxioms.contains ·)
  unless unproved.isEmpty do
    throwError "page `{shortName n}` depends on unproved axioms: {unproved.toList}"
  let env ← getEnv
  let info ← getConstInfo n
  let some idx := env.getModuleIdxFor? n | throwError "page `{shortName n}` has no module"
  let some ranges ← findDeclarationRanges? n
    | throwError "page `{shortName n}` has no source range"
  let file := env.header.moduleNames[idx]!.toString.replace "." "/" ++ ".lean"
  let text := FileMap.ofString (← IO.FS.readFile file)
  let source := String.Pos.Raw.extract text.source
    (text.ofPosition ranges.range.pos) (text.ofPosition ranges.range.endPos)
  let (statementDeps, proofDeps) := pageDeps env n
  return Json.mkObj [
    ("name", shortName n),
    ("kind", toString kind),
    ("statement", (← Meta.ppExpr info.type).pretty),
    ("source", source),
    ("file", file),
    ("line", ranges.range.pos.line),
    ("statementDeps", toJson (statementDeps.map shortName)),
    ("proofDeps", toJson (proofDeps.map shortName)),
    ("mathlibUses", toJson ((mathlibUses env n).map (·.toString)))]

/-- The JSON for every page except the test fixtures, sorted by name. -/
def graphJson : MetaM Json := do
  let pages := (getPages (← getEnv)).filter fun (n, _) => !(`MathMap.Fixture).isPrefixOf n
  let pages := pages.qsort fun (a, _) (b, _) => shortName a < shortName b
  return Json.mkObj [("pages", .arr (← pages.mapM fun (n, kind) => pageJson n kind))]

end MathMap
