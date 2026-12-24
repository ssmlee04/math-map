import MathMap.Page

/-! Reads the dependencies of a page off its compiled declaration. -/

open Lean

namespace MathMap

/-- Is `c` declared in a `MathMap` module (including the one being compiled)? -/
def isLocal (env : Environment) (c : Name) : Bool :=
  let module := match env.getModuleIdxFor? c with
    | some idx => env.header.moduleNames[idx]!
    | none => env.mainModule
  module.getRoot == `MathMap

/-- Sorts by the printed name, so that the order is the one readers of the JSON see. -/
def sortNames (names : Array Name) : Array Name :=
  names.qsort (·.toString < ·.toString)

/-- The constants in the proof of a theorem, that is, in its value. -/
def proofConstants (info : ConstantInfo) : NameSet :=
  match info.value? (allowOpaque := true) with
  | some value => value.getUsedConstantsAsSet
  | none => {}

/-- The pages reached from `start`. Local constants that are not pages (helpers and generated
auxiliaries) are looked through; constants from elsewhere are not. -/
partial def reachedPages (env : Environment) (pages : NameSet) (start : NameSet) : NameSet :=
  (start.foldl visit ({}, {})).2
where
  /-- The state is the constants seen so far and the pages among them. -/
  visit : NameSet × NameSet → Name → NameSet × NameSet
    | (seen, found), c =>
      if seen.contains c then (seen, found)
      else
        let seen := seen.insert c
        if pages.contains c then (seen, found.insert c)
        else if !isLocal env c then (seen, found)
        else match env.find? c with
          | some info => info.getUsedConstantsAsSet.foldl visit (seen, found)
          | none => (seen, found)

/-- `(statementDeps, proofDeps)`: the pages that the statement and the proof of page `n` depend on,
each sorted. The body of a definition is part of its statement. A page already in the statement is
not repeated for the proof. -/
def pageDeps (env : Environment) (n : Name) : Array Name × Array Name :=
  let kinds := getPages env
  let pages : NameSet := kinds.foldl (fun s (page, _) => s.insert page) {}
  match env.find? n with
  | none => ⟨#[], #[]⟩
  | some info =>
    let isDefinition := kinds.contains (n, .definition)
    let statement := reachedPages env pages <|
      if isDefinition then info.getUsedConstantsAsSet else info.type.getUsedConstantsAsSet
    let proof := if isDefinition then {} else reachedPages env pages (proofConstants info)
    ⟨sortNames (statement.toArray.filter (· != n)),
      sortNames (proof.toArray.filter fun c => c != n && !statement.contains c)⟩

/-- The theorems from outside `MathMap` cited directly in the proof of page `n`, sorted.
Definitions have no proof, so they cite none. -/
def mathlibUses (env : Environment) (n : Name) : Array Name :=
  if (getPages env).contains (n, .definition) then #[]
  else match env.find? n with
    | none => #[]
    | some info => sortNames <| (proofConstants info).toArray.filter fun c =>
      !isLocal env c && !Meta.isInstanceCore env c && (env.find? c matches some (.thmInfo _))

end MathMap
