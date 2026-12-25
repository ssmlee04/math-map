import Mathlib.Basic.Real.Basic
import MathMap.Page
import MathMap.Seq

/-! Subsequences of a sequence of real numbers. -/

namespace MathMap

/-- The function `f` on the natural numbers is strictly increasing: each value is smaller than
the next one. -/
@[page definition] def StrictIndex (f : ℕ → ℕ) : Prop :=
  ∀ n, f n < f (n + 1)

/-- The sequence `b` is a subsequence of `a`: its terms are terms of `a`, taken at strictly
increasing indices. -/
@[page definition] def IsSubseq (b a : ℕ → ℝ) : Prop :=
  ∃ f : ℕ → ℕ, StrictIndex f ∧ ∀ n, b n = a (f n)

/-- Every subsequence of a bounded sequence is bounded. -/
@[page lemma] theorem subseq_bounded {a b : ℕ → ℝ} (a_bdd : SeqBounded a)
    (b_sub : IsSubseq b a) : SeqBounded b := by
  obtain ⟨M, terms_le_M⟩ := a_bdd
  obtain ⟨f, _, b_eq⟩ := b_sub
  refine ⟨M, fun n => ?_⟩
  rw [b_eq n]
  exact terms_le_M (f n)

end MathMap
