import MathMap.Deps

/-! Tiny fake pages, asserted on at build time. -/

namespace MathMap.Fixture

@[page definition] def A : Prop := True
@[page lemma] theorem b : A := trivial
run_cmd do
  let pages := MathMap.getPages (← Lean.getEnv)
  unless pages.contains (`MathMap.Fixture.A, .definition) do throwError "A not registered"
  unless pages.contains (`MathMap.Fixture.b, .lemma) do throwError "b not registered"

theorem helper : A := b                       -- not a page
@[page theorem] theorem c : A := helper       -- reaches b only through helper
@[page definition] def D : Prop := A ∧ A
run_cmd do
  let env ← Lean.getEnv
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.c
  unless s == #[`MathMap.Fixture.A] do throwError "c statement deps: {s}"
  unless p == #[`MathMap.Fixture.b] do throwError "c proof deps: {p}"
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.D
  unless s == #[`MathMap.Fixture.A] && p.isEmpty do throwError "D deps: {s} {p}"

end MathMap.Fixture
