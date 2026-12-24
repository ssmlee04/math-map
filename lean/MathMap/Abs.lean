import Mathlib.Algebra.Order.Group.Unbundled.Abs
import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith
import MathMap.Page

/-! Inequalities for the absolute value of a real number. -/

namespace MathMap

/-- `|x| < e` says the same as the two inequalities `-e < x` and `x < e` together. -/
@[page lemma] theorem abs_lt_iff {x e : ℝ} : |x| < e ↔ -e < x ∧ x < e := by
  rcases le_or_gt 0 x with x_nonneg | x_neg
  · have abs_eq : |x| = x := abs_of_nonneg x_nonneg
    rw [abs_eq]
    constructor
    · intro x_lt
      have e_pos : 0 < e := lt_of_le_of_lt x_nonneg x_lt
      have neg_e_lt : -e < x := by linarith
      exact ⟨neg_e_lt, x_lt⟩
    · intro ⟨_, x_lt⟩
      exact x_lt
  · have abs_eq : |x| = -x := abs_of_neg x_neg
    rw [abs_eq]
    constructor
    · intro neg_x_lt
      have neg_e_lt : -e < x := by linarith
      have e_pos : 0 < e := by linarith
      have x_lt : x < e := lt_trans x_neg e_pos
      exact ⟨neg_e_lt, x_lt⟩
    · intro ⟨neg_e_lt, _⟩
      linarith

/-- The absolute value of a sum is at most the sum of the absolute values. -/
@[page theorem] theorem abs_triangle (a b : ℝ) : |a + b| ≤ |a| + |b| := by
  have le_abs : ∀ x : ℝ, x ≤ |x| := fun x => le_abs_self x
  have neg_le_abs : ∀ x : ℝ, -x ≤ |x| := fun x => by linarith [neg_abs_le x]
  rcases le_or_gt 0 (a + b) with sum_nonneg | sum_neg
  · have abs_eq : |a + b| = a + b := abs_of_nonneg sum_nonneg
    linarith [le_abs a, le_abs b]
  · have abs_eq : |a + b| = -(a + b) := abs_of_neg sum_neg
    linarith [neg_le_abs a, neg_le_abs b]

end MathMap
