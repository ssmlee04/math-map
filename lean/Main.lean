import MathMap.Export

/-! `lake exe export <out.json>` writes every page of the compiled `MathMap` library as JSON. -/

open Lean

def main (args : List String) : IO UInt32 := do
  let [out] := args | do
    IO.eprintln "usage: lake exe export <out.json>"
    return 1
  initSearchPath (← findSysroot)
  -- Needed for `loadExts`, which fills the `page` extension and mathlib's notation.
  unsafe enableInitializersExecution
  let env ← importModules (loadExts := true) #[{ module := `MathMap }] {}
  -- `currNamespace` makes statements print `IsSup` rather than `MathMap.IsSup`.
  let ctx := {
    fileName := "<export>", fileMap := default, currNamespace := `MathMap
    options := pp.unicode.fun.set {} true }
  let json ← Core.CoreM.toIO' MathMap.graphJson.run' ctx { env }
  IO.FS.writeFile out json.compress
  return 0
