import Mathlib.Basic.Real.Basic
import Mathlib.Tactic.Linarith
import MathMap.Abs
import MathMap.Bounds
import MathMap.Page
import MathMap.Seq
import MathMap.Start

/-! Increasing sequences and the monotone convergence theorem. -/

namespace MathMap

/-- The sequence `a` is increasing: no term is larger than the next one. -/
@[page definition] def Increasing (a : ℕ → ℝ) : Prop :=
  ∀ n, a n ≤ a (n + 1)

/-- In an increasing sequence, a term is at most every later term. -/
@[page lemma] theorem increasing_le {a : ℕ → ℝ} (ha : Increasing a) {m n : ℕ} (m_le_n : m ≤ n) :
    a m ≤ a n := by
  have every_gap : ∀ k : ℕ, a m ≤ a (m + k) := by
    intro k
    induction k with
    | zero => exact le_refl (a m)
    | succ k ih =>
      have next : a (m + k) ≤ a (m + k + 1) := ha (m + k)
      exact le_trans ih next
  obtain ⟨k, n_eq⟩ := Nat.exists_eq_add_of_le m_le_n
  rw [n_eq]
  exact every_gap k

/-- The sequence `a` is bounded above: one number `M` is at least every term. -/
@[page definition] def BoundedAboveSeq (a : ℕ → ℝ) : Prop :=
  ∃ M, ∀ n, a n ≤ M

/-- Every increasing sequence that is bounded above converges. -/
@[page theorem] theorem monotone_convergence {a : ℕ → ℝ} (a_incr : Increasing a)
    (a_bdd : BoundedAboveSeq a) : Converges a := by
  let S : Set ℝ := {x | ∃ n, x = a n}
  have term_mem : ∀ n, a n ∈ S := fun n => ⟨n, rfl⟩
  have S_nonempty : S.Nonempty := ⟨a 0, term_mem 0⟩
  obtain ⟨M, terms_le_M⟩ := a_bdd
  have M_upper : IsUpperBound S M := by
    intro x ⟨n, x_eq⟩
    rw [x_eq]
    exact terms_le_M n
  obtain ⟨s, s_sup⟩ := lub_property S_nonempty ⟨M, M_upper⟩
  have s_upper : IsUpperBound S s := s_sup.1
  have to_s : ConvergesTo a s := by
    intro ε ε_pos
    obtain ⟨x, ⟨N, x_eq⟩, x_large⟩ := sup_approx s_sup ε ε_pos
    have aN_large : s - ε < a N := by
      rw [← x_eq]
      exact x_large
    refine ⟨N, fun n n_ge => ?_⟩
    have aN_le : a N ≤ a n := increasing_le a_incr n_ge
    have an_le : a n ≤ s := s_upper (a n) (term_mem n)
    have lower : -ε < a n - s := by linarith
    have upper : a n - s < ε := by linarith
    exact abs_lt_iff.mpr ⟨lower, upper⟩
  exact ⟨s, to_s⟩

end MathMap
