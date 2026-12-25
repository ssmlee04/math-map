import MathMap.Guard

/-! Assembles the JSON that the site reads. Run from the directory that holds `MathMap/`. -/

open Lean

namespace MathMap

/-- A page's name as the site shows it, without the `MathMap.` prefix. -/
def shortName (n : Name) : String :=
  (n.replacePrefix `MathMap .anonymous).toString

/-- One page's JSON object. `order` is its place among all pages in source order. -/
def pageJson (n : Name) (kind : PageKind) (order : Nat) : MetaM Json := do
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
    ("order", order),
    ("statementDeps", toJson (statementDeps.map shortName)),
    ("proofDeps", toJson (proofDeps.map shortName)),
    ("mathlibUses", toJson ((mathlibUses env n).map (·.toString)))]

/-- Where page `n` is declared: the position of its module among the imports of `MathMap.lean`, as
written there, then its line. (Module indices would not do: they follow dependencies.) -/
def sourcePosition (n : Name) : MetaM (Nat × Nat) := do
  let env ← getEnv
  let some root := env.getModuleIdx? `MathMap | throwError "the module `MathMap` is not imported"
  let imports := env.header.moduleData[root]!.imports.map (·.module)
  let some idx := env.getModuleIdxFor? n | throwError "page `{shortName n}` has no module"
  let module := env.header.moduleNames[idx]!
  let some position := imports.idxOf? module
    | throwError "page `{shortName n}` is in `{module}`, which MathMap.lean does not import"
  let some ranges ← findDeclarationRanges? n
    | throwError "page `{shortName n}` has no source range"
  return (position, ranges.range.pos.line)

/-- The JSON for every page except the test fixtures, sorted by name. Fails, listing every
violation, if some page must not be exported. -/
def graphJson : MetaM Json := do
  let env ← getEnv
  let pages := (getPages env).filter fun (n, _) => !(`MathMap.Fixture).isPrefixOf n
  let violations := pages.flatMap fun (n, kind) =>
    (startViolations n kind ++ pageViolations env n kind).map fun violation => s!"page `{shortName n}` {violation}"
  unless violations.isEmpty do throwError ("\n".intercalate violations.toList)
  let positioned ← pages.mapM fun (n, kind) => return (← sourcePosition n, n, kind)
  let inSource := positioned.qsort fun (a, _) (b, _) => a.1 < b.1 || a.1 == b.1 && a.2 < b.2
  let ordered := inSource.mapIdx fun order (_, n, kind) => (n, kind, order)
  let byName := ordered.qsort fun (a, _) (b, _) => shortName a < shortName b
  return Json.mkObj [("pages", .arr (← byName.mapM fun (n, kind, order) => pageJson n kind order))]

end MathMap
