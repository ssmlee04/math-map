import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith
import MathMap.Abs
import MathMap.Monotone
import MathMap.Page
import MathMap.Seq

/-! Decreasing sequences, and monotone convergence for them. -/

namespace MathMap

/-- The sequence `a` is decreasing: no term is smaller than the next one. -/
@[page definition] def Decreasing (a : ℕ → ℝ) : Prop :=
  ∀ n, a (n + 1) ≤ a n

/-- The sequence `a` is bounded below: one number `m` is at most every term. -/
@[page definition] def BoundedBelowSeq (a : ℕ → ℝ) : Prop :=
  ∃ m, ∀ n, m ≤ a n

/-- A bounded sequence is bounded above and bounded below. -/
@[page lemma] theorem bounded_above_below {a : ℕ → ℝ} (a_bdd : SeqBounded a) :
    BoundedAboveSeq a ∧ BoundedBelowSeq a := by
  obtain ⟨M, abs_le_M⟩ := a_bdd
  have above : BoundedAboveSeq a :=
    ⟨M, fun n => le_trans (le_abs_self (a n)) (abs_le_M n)⟩
  have below : BoundedBelowSeq a := by
    refine ⟨-M, fun n => ?_⟩
    have neg_M_le : -M ≤ -|a n| := by linarith [abs_le_M n]
    exact le_trans neg_M_le (neg_abs_le (a n))
  exact ⟨above, below⟩

/-- If a sequence converges to `L`, then its negative converges to `-L`. -/
@[page lemma] theorem converges_neg {a : ℕ → ℝ} {L : ℝ} (hL : ConvergesTo a L) :
    ConvergesTo (fun n => -a n) (-L) := by
  intro ε ε_pos
  obtain ⟨N, close_to_L⟩ := hL ε ε_pos
  refine ⟨N, fun n n_ge => ?_⟩
  obtain ⟨lower, upper⟩ := abs_lt_iff.mp (close_to_L n n_ge)
  have neg_upper : -a n - -L < ε := by linarith
  have neg_lower : -ε < -a n - -L := by linarith
  exact abs_lt_iff.mpr ⟨neg_lower, neg_upper⟩

/-- Every decreasing sequence that is bounded below converges. -/
@[page theorem] theorem monotone_convergence_decreasing {a : ℕ → ℝ} (a_decr : Decreasing a)
    (a_bdd : BoundedBelowSeq a) : Converges a := by
  let b : ℕ → ℝ := fun n => -a n
  have b_incr : Increasing b := fun n => neg_le_neg (a_decr n)
  have b_bdd : BoundedAboveSeq b := by
    obtain ⟨m, m_le⟩ := a_bdd
    exact ⟨-m, fun n => neg_le_neg (m_le n)⟩
  obtain ⟨L, b_to_L⟩ := monotone_convergence b_incr b_bdd
  have neg_b_to : ConvergesTo (fun n => -b n) (-L) := converges_neg b_to_L
  have neg_b_eq : (fun n => -b n) = a := funext fun n => neg_neg (a n)
  rw [neg_b_eq] at neg_b_to
  exact ⟨-L, neg_b_to⟩

end MathMap
