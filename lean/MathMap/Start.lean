import Mathlib.Algebra.Field.IsField
import Mathlib.Algebra.Order.Archimedean.Real.Basic
import MathMap.Bounds

/-! Starting points: facts about the real numbers taken from mathlib, not proved here. -/

namespace MathMap

/-- The real numbers are a linearly ordered field: they are a field, `≤` is a linear order
(reflexive, transitive, antisymmetric, total), and the order is compatible with the arithmetic. -/
@[page start] theorem real_ordered_field :
    IsField ℝ ∧
    (∀ a : ℝ, a + -a = 0) ∧
    (∀ a : ℝ, a ≤ a) ∧
    (∀ a b c : ℝ, a ≤ b → b ≤ c → a ≤ c) ∧
    (∀ a b : ℝ, a ≤ b → b ≤ a → a = b) ∧
    (∀ a b : ℝ, a ≤ b ∨ b ≤ a) ∧
    IsStrictOrderedRing ℝ :=
  ⟨Field.toIsField ℝ, add_neg_cancel, le_refl, fun _ _ _ => le_trans, fun _ _ => le_antisymm,
    le_total, inferInstance⟩

/-- Every nonempty set of real numbers that has an upper bound has a supremum. -/
@[page start] theorem lub_property {S : Set ℝ} (hne : S.Nonempty)
    (hbdd : ∃ b, IsUpperBound S b) : ∃ s, IsSup S s := by
  obtain ⟨b, hb⟩ := hbdd
  obtain ⟨s, hs⟩ := Real.exists_isLUB hne ⟨b, fun x hx => hb x hx⟩
  exact ⟨s, fun x hx => hs.1 hx, fun c hc => hs.2 fun x hx => hc x hx⟩

/-- The Archimedean property: every real number is smaller than some natural number. -/
@[page start] theorem archimedean : ∀ x : ℝ, ∃ n : ℕ, x < n :=
  fun x => exists_nat_gt x

end MathMap
