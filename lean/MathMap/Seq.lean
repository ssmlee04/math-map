import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith
import MathMap.Abs
import MathMap.Page
import MathMap.Start

/-! Sequences of real numbers: limits, convergence and boundedness. -/

namespace MathMap

/-- `L` is a limit of the sequence `a`: for every `ε > 0`, all terms from some index `N` on are
at distance less than `ε` from `L`. -/
@[page definition] def ConvergesTo (a : ℕ → ℝ) (L : ℝ) : Prop :=
  ∀ ε > 0, ∃ N, ∀ n ≥ N, |a n - L| < ε

/-- The sequence `a` is convergent: it converges to some real number. -/
@[page definition] def Converges (a : ℕ → ℝ) : Prop :=
  ∃ L, ConvergesTo a L

/-- A sequence has at most one limit. -/
@[page theorem] theorem limit_unique {a : ℕ → ℝ} {L M : ℝ} (hL : ConvergesTo a L)
    (hM : ConvergesTo a M) : L = M := by
  by_contra L_ne_M
  have dist_pos : 0 < |L - M| := by
    rcases lt_or_gt_of_ne L_ne_M with L_lt_M | M_lt_L
    · have diff_neg : L - M < 0 := by linarith
      rw [abs_of_neg diff_neg]
      linarith
    · have diff_pos : 0 < L - M := by linarith
      rw [abs_of_nonneg diff_pos.le]
      exact diff_pos
  have half_pos : 0 < |L - M| / 2 := by linarith
  obtain ⟨N₁, close_to_L⟩ := hL (|L - M| / 2) half_pos
  obtain ⟨N₂, close_to_M⟩ := hM (|L - M| / 2) half_pos
  let n := max N₁ N₂
  have near_L : |a n - L| < |L - M| / 2 := close_to_L n (le_max_left N₁ N₂)
  have near_M : |a n - M| < |L - M| / 2 := close_to_M n (le_max_right N₁ N₂)
  have near_L' : |L - a n| < |L - M| / 2 := by
    obtain ⟨lower, upper⟩ := abs_lt_iff.mp near_L
    exact abs_lt_iff.mpr ⟨by linarith, by linarith⟩
  have split : L - M = (L - a n) + (a n - M) := by ring
  have triangle : |L - M| ≤ |L - a n| + |a n - M| := by
    calc |L - M| = |(L - a n) + (a n - M)| := by rw [← split]
      _ ≤ |L - a n| + |a n - M| := abs_triangle (L - a n) (a n - M)
  linarith

/-- The sequence `1 / (n + 1)` converges to `0`. -/
@[page lemma] theorem inv_nat_converges : ConvergesTo (fun n => 1 / ((n : ℝ) + 1)) 0 := by
  intro ε ε_pos
  obtain ⟨N, N_large⟩ := archimedean (1 / ε)
  refine ⟨N, fun n n_ge => ?_⟩
  have N_le_n : (N : ℝ) ≤ n := Nat.cast_le.mpr n_ge
  have n_large : 1 / ε < (n : ℝ) + 1 := by linarith
  have n_nonneg : (0 : ℝ) ≤ n := Nat.cast_nonneg n
  have denom_pos : 0 < (n : ℝ) + 1 := by linarith
  have one_lt : 1 < ε * ((n : ℝ) + 1) := (div_lt_iff₀' ε_pos).mp n_large
  have term_lt : 1 / ((n : ℝ) + 1) < ε := (div_lt_iff₀ denom_pos).mpr one_lt
  have term_pos : 0 < 1 / ((n : ℝ) + 1) := one_div_pos.mpr denom_pos
  calc |1 / ((n : ℝ) + 1) - 0| = |1 / ((n : ℝ) + 1)| := by rw [sub_zero]
    _ = 1 / ((n : ℝ) + 1) := abs_of_nonneg term_pos.le
    _ < ε := term_lt

/-- The sequence `a` is bounded: one number `M` bounds the absolute value of every term. -/
@[page definition] def SeqBounded (a : ℕ → ℝ) : Prop :=
  ∃ M, ∀ n, |a n| ≤ M

/-- Every convergent sequence is bounded. -/
@[page theorem] theorem convergent_bounded {a : ℕ → ℝ} (ha : Converges a) : SeqBounded a := by
  obtain ⟨L, hL⟩ := ha
  obtain ⟨N, close_to_L⟩ := hL 1 one_pos
  have late_terms : ∀ n ≥ N, |a n| < 1 + |L| := by
    intro n n_ge
    have near_L : |a n - L| < 1 := close_to_L n n_ge
    have split : a n = (a n - L) + L := by ring
    calc |a n| = |(a n - L) + L| := by rw [← split]
      _ ≤ |a n - L| + |L| := abs_triangle (a n - L) L
      _ < 1 + |L| := by linarith
  have early_terms : ∀ m : ℕ, ∃ K, ∀ n < m, |a n| ≤ K := by
    intro m
    induction m with
    | zero => exact ⟨0, fun n n_lt => absurd n_lt (Nat.not_lt_zero n)⟩
    | succ m ih =>
      obtain ⟨K, hK⟩ := ih
      refine ⟨max K |a m|, fun n n_lt => ?_⟩
      rcases Nat.lt_succ_iff_lt_or_eq.mp n_lt with n_lt_m | n_eq_m
      · exact le_trans (hK n n_lt_m) (le_max_left K |a m|)
      · rw [n_eq_m]
        exact le_max_right K |a m|
  obtain ⟨K, hK⟩ := early_terms N
  refine ⟨max K (1 + |L|), fun n => ?_⟩
  rcases lt_or_ge n N with n_lt | n_ge
  · exact le_trans (hK n n_lt) (le_max_left K (1 + |L|))
  · exact le_trans (late_terms n n_ge).le (le_max_right K (1 + |L|))

end MathMap
