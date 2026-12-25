import Mathlib.Basic.Real.Basic
import Mathlib.Data.Finset.Defs
import Mathlib.Tactic.Linarith
import MathMap.Abs
import MathMap.Page

/-! Open, closed, bounded and compact sets of real numbers. -/

namespace MathMap

/-- `U` is open: with each point `x`, it contains all numbers at distance less than some `ε > 0`
from `x`. -/
@[page definition] def IsOpenSet (U : Set ℝ) : Prop :=
  ∀ x ∈ U, ∃ ε > 0, ∀ y, |y - x| < ε → y ∈ U

/-- `F` is closed: its complement is open. -/
@[page definition] def IsClosedSet (F : Set ℝ) : Prop :=
  IsOpenSet Fᶜ

/-- Every open interval is an open set. -/
@[page lemma] theorem open_interval_open : ∀ a b : ℝ, IsOpenSet {x | a < x ∧ x < b} := by
  intro a b x ⟨a_lt_x, x_lt_b⟩
  let ε := min (x - a) (b - x)
  have ε_pos : 0 < ε := lt_min (by linarith) (by linarith)
  have ε_le_left : ε ≤ x - a := min_le_left (x - a) (b - x)
  have ε_le_right : ε ≤ b - x := min_le_right (x - a) (b - x)
  refine ⟨ε, ε_pos, fun y y_near => ?_⟩
  obtain ⟨lower, upper⟩ := abs_lt_iff.mp y_near
  have a_lt_y : a < y := by linarith
  have y_lt_b : y < b := by linarith
  exact ⟨a_lt_y, y_lt_b⟩

/-- `S` is bounded: one number `M` bounds the absolute value of every element. -/
@[page definition] def IsBoundedSet (S : Set ℝ) : Prop :=
  ∃ M, ∀ x ∈ S, |x| ≤ M

/-- The sets `U i` form an open cover of `K`: each of them is open, and every point of `K` lies in
at least one of them. -/
@[page definition] def IsOpenCover {ι : Type} (U : ι → Set ℝ) (K : Set ℝ) : Prop :=
  (∀ i, IsOpenSet (U i)) ∧ ∀ x ∈ K, ∃ i, x ∈ U i

/-- `K` is compact: from every open cover of `K`, finitely many sets can be selected that already
cover `K`. -/
@[page definition] def IsCompactSet (K : Set ℝ) : Prop :=
  ∀ (ι : Type) (U : ι → Set ℝ), IsOpenCover U K → ∃ s : Finset ι, ∀ x ∈ K, ∃ i ∈ s, x ∈ U i

end MathMap
