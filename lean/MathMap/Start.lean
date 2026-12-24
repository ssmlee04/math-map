import Mathlib.Algebra.Order.Archimedean.Real.Basic
import MathMap.Bounds

/-! Starting points: facts about the real numbers taken from mathlib, not proved here. -/

namespace MathMap

/-- The real numbers are a linearly ordered field. The field operations and the linear order are
part of mathlib's `ℝ`; the statement says that they are compatible. -/
@[page start] theorem real_ordered_field : IsStrictOrderedRing ℝ :=
  inferInstance

/-- Every nonempty set of real numbers that has an upper bound has a supremum. -/
@[page start] theorem lub_property {S : Set ℝ} (hne : S.Nonempty)
    (hbdd : ∃ b, IsUpperBound S b) : ∃ s, IsSup S s := by
  obtain ⟨b, hb⟩ := hbdd
  obtain ⟨s, hs⟩ := Real.exists_isLUB hne ⟨b, fun x hx => hb x hx⟩
  exact ⟨s, fun x hx => hs.1 hx, fun c hc => hs.2 fun x hx => hc x hx⟩

end MathMap
