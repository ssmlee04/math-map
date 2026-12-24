import MathMap.Fixture

/-! Asserts that pages tagged in an imported module are returned by `getPages`. -/

run_cmd do
  let pages := MathMap.getPages (← Lean.getEnv)
  unless pages.contains (`MathMap.Fixture.A, .definition) do throwError "imported A not found"
  unless pages.contains (`MathMap.Fixture.b, .lemma) do throwError "imported b not found"
