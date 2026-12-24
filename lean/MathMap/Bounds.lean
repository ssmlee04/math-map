import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith
import MathMap.Page

/-! Upper bounds and suprema of sets of real numbers. -/

namespace MathMap

/-- `b` is an upper bound of `S`: no element of `S` is larger than `b`. -/
@[page definition] def IsUpperBound (S : Set ℝ) (b : ℝ) : Prop :=
  ∀ x ∈ S, x ≤ b

/-- `s` is the supremum of `S`: an upper bound of `S` that is at most every upper bound of `S`. -/
@[page definition] def IsSup (S : Set ℝ) (s : ℝ) : Prop :=
  IsUpperBound S s ∧ ∀ b, IsUpperBound S b → s ≤ b

/-- A set has at most one supremum. -/
@[page lemma] theorem sup_unique {S : Set ℝ} {s t : ℝ} (hs : IsSup S s) (ht : IsSup S t) :
    s = t := by
  have s_upper : IsUpperBound S s := hs.1
  have t_upper : IsUpperBound S t := ht.1
  have s_le_t : s ≤ t := hs.2 t t_upper
  have t_le_s : t ≤ s := ht.2 s s_upper
  exact le_antisymm s_le_t t_le_s

/-- A set has elements arbitrarily close to its supremum. -/
@[page lemma] theorem sup_approx {S : Set ℝ} {s : ℝ} (hs : IsSup S s) :
    ∀ ε > 0, ∃ x ∈ S, s - ε < x := by
  intro ε ε_pos
  by_contra none_larger
  have smaller_upper : IsUpperBound S (s - ε) := by
    intro x hx
    exact le_of_not_gt fun x_larger => none_larger ⟨x, hx, x_larger⟩
  have s_le : s ≤ s - ε := hs.2 (s - ε) smaller_upper
  linarith

end MathMap
