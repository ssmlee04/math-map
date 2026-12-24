import MathMap.Deps

/-! Assembles the JSON that the site reads. Run from the directory that holds `MathMap/`. -/

open Lean

namespace MathMap

/-- A page's name as the site shows it, without the `MathMap.` prefix. -/
def shortName (n : Name) : String :=
  (n.replacePrefix `MathMap .anonymous).toString

/-- One page's JSON object. Fails if its proof depends on `sorry`. -/
def pageJson (n : Name) (kind : PageKind) : MetaM Json := do
  if (← collectAxioms n).contains ``sorryAx then
    throwError "page `{shortName n}` depends on `sorry`"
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
