import MathMap.Page

/-! Tiny fake pages, asserted on at build time. -/

namespace MathMap.Fixture

@[page definition] def A : Prop := True
@[page lemma] theorem b : A := trivial
run_cmd do
  let pages := MathMap.getPages (← Lean.getEnv)
  unless pages.contains (`MathMap.Fixture.A, .definition) do throwError "A not registered"
  unless pages.contains (`MathMap.Fixture.b, .lemma) do throwError "b not registered"

end MathMap.Fixture
