import Lean

/-! The `@[page <kind>]` attribute, which marks a declaration as a page. -/

open Lean

/-- `@[page definition]`, `@[page lemma]`, `@[page theorem]` or `@[page start]`.
The words are non-reserved (`&`), so they remain usable as identifiers. -/
syntax (name := page) &"page " (&"definition" <|> &"lemma" <|> &"theorem" <|> &"start") : attr

namespace MathMap

inductive PageKind where
  | definition
  | lemma
  | «theorem»
  | start
  deriving BEq, Repr, Inhabited

instance : ToString PageKind where
  toString
    | .definition => "definition"
    | .lemma => "lemma"
    | .theorem => "theorem"
    | .start => "start"

initialize pageExt : SimplePersistentEnvExtension (Name × PageKind) (Array (Name × PageKind)) ←
  registerSimplePersistentEnvExtension {
    addEntryFn := Array.push
    addImportedFn := fun imported => imported.foldl Array.append #[]
  }

/-- Every tagged declaration, from all imported modules and the current one. -/
def getPages (env : Environment) : Array (Name × PageKind) :=
  pageExt.getState env

initialize registerBuiltinAttribute {
  name := `page
  descr := "marks a declaration as a Math Map page"
  add := fun decl stx kind => do
    unless kind == AttributeKind.global do throwError "`page` must be a global attribute"
    if (getPages (← getEnv)).any (·.1 == decl) then throwError "`{decl}` is already a page"
    let pageKind ← match stx[1][0].getAtomVal with
      | "definition" => pure PageKind.definition
      | "lemma" => pure PageKind.lemma
      | "theorem" => pure PageKind.theorem
      | "start" => pure PageKind.start
      | _ => throwError "unknown page kind"
    modifyEnv (pageExt.addEntry · (decl, pageKind))
}

end MathMap
