import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Choose
import Mathlib.Tactic.Push
import MathMap.Decreasing
import MathMap.Monotone
import MathMap.Page
import MathMap.Seq
import MathMap.Subseq

/-! Monotone subsequences and the Bolzano–Weierstrass theorem. -/

namespace MathMap

/-- Every sequence of real numbers has a subsequence that is increasing or decreasing. -/
@[page theorem] theorem exists_monotone_subseq (a : ℕ → ℝ) :
    ∃ b, IsSubseq b a ∧ (Increasing b ∨ Decreasing b) := by
  let IsPeak : ℕ → Prop := fun n => ∀ m ≥ n, a m ≤ a n
  by_cases peaks : ∀ M, ∃ n ≥ M, IsPeak n
  · -- Case 1: there are peaks beyond every index.
    choose g g_ge g_peak using peaks
    -- `f 0 = g 0`, and `f (k + 1) = g (f k + 1)`.
    let f : ℕ → ℕ := Nat.rec (g 0) (fun _ previous => g (previous + 1))
    have f_strict : StrictIndex f := fun k => g_ge (f k + 1)
    have f_peak : ∀ k, IsPeak (f k) := by
      intro k
      cases k with
      | zero => exact g_peak 0
      | succ k => exact g_peak (f k + 1)
    have b_decr : Decreasing (fun k => a (f k)) :=
      fun k => f_peak k (f (k + 1)) (f_strict k).le
    exact ⟨fun k => a (f k), ⟨f, f_strict, fun _ => rfl⟩, Or.inr b_decr⟩
  · -- Case 2: there are no peaks from some index `N` on.
    push Not at peaks
    obtain ⟨N, no_peak⟩ := peaks
    have later_larger : ∀ n ≥ N, ∃ m, n < m ∧ a n < a m := by
      intro n n_ge
      have not_peak : ¬ ∀ m ≥ n, a m ≤ a n := no_peak n n_ge
      push Not at not_peak
      obtain ⟨m, m_ge, am_larger⟩ := not_peak
      have m_ne : n ≠ m := by
        intro n_eq
        rw [n_eq] at am_larger
        exact lt_irrefl (a m) am_larger
      exact ⟨m, lt_of_le_of_ne m_ge m_ne, am_larger⟩
    -- `choose!` gives `h` for every `n`, unspecified below `N`; only its values at `n ≥ N` are used.
    choose! h h_gt h_larger using later_larger
    -- `f 0 = N`, and `f (k + 1) = h (f k)`.
    let f : ℕ → ℕ := Nat.rec N (fun _ previous => h previous)
    have f_ge : ∀ k, f k ≥ N := by
      intro k
      induction k with
      | zero => exact le_refl N
      | succ k ih => exact le_trans ih (h_gt (f k) ih).le
    have f_strict : StrictIndex f := fun k => h_gt (f k) (f_ge k)
    have b_incr : Increasing (fun k => a (f k)) :=
      fun k => (h_larger (f k) (f_ge k)).le
    exact ⟨fun k => a (f k), ⟨f, f_strict, fun _ => rfl⟩, Or.inl b_incr⟩

/-- Every bounded sequence of real numbers has a convergent subsequence. -/
@[page theorem] theorem bolzano_weierstrass {a : ℕ → ℝ} (a_bdd : SeqBounded a) :
    ∃ b, IsSubseq b a ∧ Converges b := by
  obtain ⟨b, b_sub, b_monotone⟩ := exists_monotone_subseq a
  have b_bdd : SeqBounded b := subseq_bounded a_bdd b_sub
  obtain ⟨b_above, b_below⟩ := bounded_above_below b_bdd
  have b_conv : Converges b := by
    rcases b_monotone with b_incr | b_decr
    · exact monotone_convergence b_incr b_above
    · exact monotone_convergence_decreasing b_decr b_below
  exact ⟨b, b_sub, b_conv⟩

end MathMap
