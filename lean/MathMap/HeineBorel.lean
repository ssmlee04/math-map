import Mathlib.Basic.Real.Basic
import Mathlib.Data.Finset.Image
import Mathlib.Data.Finset.Lattice.Fold
import Mathlib.Tactic.Linarith
import MathMap.Abs
import MathMap.Bounds
import MathMap.Page
import MathMap.Start
import MathMap.Topology

/-! Compact sets of real numbers and the Heine–Borel theorem. -/

namespace MathMap

/-- Every closed bounded interval is compact. -/
@[page theorem] theorem closed_interval_compact :
    ∀ a b : ℝ, a ≤ b → IsCompactSet {x | a ≤ x ∧ x ≤ b} := by
  classical
  intro a b a_le_b ι U U_cover
  have U_open : ∀ i, IsOpenSet (U i) := U_cover.1
  -- The points `x` of the interval such that finitely many `U i` cover everything from `a` to `x`.
  let C : Set ℝ :=
    {x | a ≤ x ∧ x ≤ b ∧ ∃ J : Finset ι, ∀ y, a ≤ y → y ≤ x → ∃ i ∈ J, y ∈ U i}
  -- Stage 1: `a` belongs to `C`.
  have a_mem : a ∈ C := by
    obtain ⟨i, a_in⟩ := U_cover.2 a ⟨le_refl a, a_le_b⟩
    refine ⟨le_refl a, a_le_b, {i}, fun y a_le_y y_le_a => ⟨i, Finset.mem_singleton_self i, ?_⟩⟩
    have y_eq : y = a := le_antisymm y_le_a a_le_y
    rw [y_eq]
    exact a_in
  -- Stage 2: `C` has a supremum `s`, and `a ≤ s ≤ b`.
  have b_upper : IsUpperBound C b := fun x x_mem => x_mem.2.1
  obtain ⟨s, s_sup⟩ := lub_property ⟨a, a_mem⟩ ⟨b, b_upper⟩
  have s_upper : IsUpperBound C s := s_sup.1
  have a_le_s : a ≤ s := s_upper a a_mem
  have s_le_b : s ≤ b := s_sup.2 b b_upper
  -- Stage 3: one member `U k` of the cover contains an interval around `s`.
  obtain ⟨k, s_in⟩ := U_cover.2 s ⟨a_le_s, s_le_b⟩
  obtain ⟨ε, ε_pos, near_s⟩ := U_open k s s_in
  -- Stage 4: finitely many members cover everything from `a` up to `s + ε`.
  obtain ⟨c, ⟨_, _, Jc, Jc_covers⟩, c_large⟩ := sup_approx s_sup ε ε_pos
  let J : Finset ι := insert k Jc
  have J_covers : ∀ y, a ≤ y → y < s + ε → ∃ i ∈ J, y ∈ U i := by
    intro y a_le_y y_lt
    rcases le_or_gt y c with y_le_c | c_lt_y
    · obtain ⟨i, i_mem, y_in⟩ := Jc_covers y a_le_y y_le_c
      exact ⟨i, Finset.mem_insert_of_mem i_mem, y_in⟩
    · have y_near : |y - s| < ε := abs_lt_iff.mpr ⟨by linarith, by linarith⟩
      exact ⟨k, Finset.mem_insert_self k Jc, near_s y y_near⟩
  -- Stage 5: `s` belongs to `C`.
  have s_mem : s ∈ C :=
    ⟨a_le_s, s_le_b, J, fun y a_le_y y_le_s => J_covers y a_le_y (by linarith)⟩
  -- Stage 6: `s = b`, because otherwise `C` contains a point `t` beyond `s`.
  have s_not_lt : ¬ s < b := by
    intro s_lt_b
    let t := min (s + ε / 2) b
    have s_lt_t : s < t := lt_min (by linarith) s_lt_b
    have t_le_b : t ≤ b := min_le_right (s + ε / 2) b
    have t_le : t ≤ s + ε / 2 := min_le_left (s + ε / 2) b
    have t_mem : t ∈ C :=
      ⟨by linarith, t_le_b, J, fun y a_le_y y_le_t => J_covers y a_le_y (by linarith)⟩
    have t_le_s : t ≤ s := s_upper t t_mem
    linarith
  have s_eq_b : s = b := le_antisymm s_le_b (le_of_not_gt s_not_lt)
  -- Conclusion: `b` belongs to `C`.
  have b_mem : b ∈ C := by
    rw [← s_eq_b]
    exact s_mem
  obtain ⟨_, _, Jb, Jb_covers⟩ := b_mem
  exact ⟨Jb, fun y y_mem => Jb_covers y y_mem.1 y_mem.2⟩

/-- A closed subset of a compact set is compact. -/
@[page lemma] theorem compact_of_closed_subset {K F : Set ℝ} (K_compact : IsCompactSet K)
    (F_closed : IsClosedSet F) (F_sub : F ⊆ K) : IsCompactSet F := by
  intro ι U U_cover
  -- The given family with one more member, `Fᶜ`, whose index is `none`.
  let V : Option ι → Set ℝ := fun j => j.elim Fᶜ U
  have V_open : ∀ j, IsOpenSet (V j) := by
    intro j
    cases j with
    | none => exact F_closed
    | some i => exact U_cover.1 i
  have V_covers : ∀ x ∈ K, ∃ j, x ∈ V j := by
    intro x _
    by_cases x_in : x ∈ F
    · obtain ⟨i, x_in_U⟩ := U_cover.2 x x_in
      exact ⟨some i, x_in_U⟩
    · exact ⟨none, x_in⟩
  have V_cover : IsOpenCover V K := ⟨V_open, V_covers⟩
  obtain ⟨J, J_covers⟩ := K_compact (Option ι) V V_cover
  -- `J'` consists of the indices `i` of the given family with `some i ∈ J`.
  let J' : Finset ι := J.filterMap id (fun _ _ _ h h' => h.trans h'.symm)
  refine ⟨J', fun x x_in => ?_⟩
  obtain ⟨j, j_mem, x_in_V⟩ := J_covers x (F_sub x_in)
  cases j with
  | none => exact absurd x_in x_in_V
  | some i => exact ⟨i, (Finset.mem_filterMap id).mpr ⟨some i, j_mem, rfl⟩, x_in_V⟩

/-- Every compact set is bounded. -/
@[page lemma] theorem compact_bounded {K : Set ℝ} (K_compact : IsCompactSet K) :
    IsBoundedSet K := by
  let U : ℕ → Set ℝ := fun n => {x | -((n : ℝ) + 1) < x ∧ x < (n : ℝ) + 1}
  have U_open : ∀ n, IsOpenSet (U n) :=
    fun n => open_interval_open (-((n : ℝ) + 1)) ((n : ℝ) + 1)
  have U_covers : ∀ x ∈ K, ∃ n, x ∈ U n := by
    intro x _
    obtain ⟨n, n_large⟩ := archimedean |x|
    have abs_lt : |x| < (n : ℝ) + 1 := by linarith
    exact ⟨n, abs_lt_iff.mp abs_lt⟩
  have U_cover : IsOpenCover U K := ⟨U_open, U_covers⟩
  obtain ⟨J, J_covers⟩ := K_compact ℕ U U_cover
  -- The largest element of `J`, or `0` if `J` is empty.
  let N : ℕ := J.sup id
  have le_N : ∀ n ∈ J, n ≤ N := fun n n_mem => Finset.le_sup (f := id) n_mem
  refine ⟨(N : ℝ) + 1, fun x x_in => ?_⟩
  obtain ⟨n, n_mem, x_in_U⟩ := J_covers x x_in
  have abs_lt : |x| < (n : ℝ) + 1 := abs_lt_iff.mpr x_in_U
  have n_le_N : (n : ℝ) ≤ N := Nat.cast_le.mpr (le_N n n_mem)
  linarith

/-- Every compact set is closed. -/
@[page lemma] theorem compact_closed {K : Set ℝ} (K_compact : IsCompactSet K) :
    IsClosedSet K := by
  have compl_open : IsOpenSet Kᶜ := by
    intro x x_out
    have denom_pos : ∀ n : ℕ, 0 < (n : ℝ) + 1 := fun n => by
      have n_nonneg : (0 : ℝ) ≤ n := Nat.cast_nonneg n
      linarith
    -- Step 1: the numbers at distance larger than `1 / (n + 1)` from `x`.
    let U : ℕ → Set ℝ := fun n => {y | 1 / ((n : ℝ) + 1) < |y - x|}
    -- Step 2: each of these sets is open.
    have U_open : ∀ n, IsOpenSet (U n) := by
      intro n y y_in
      have y_far : 1 / ((n : ℝ) + 1) < |y - x| := y_in
      refine ⟨|y - x| - 1 / ((n : ℝ) + 1), by linarith, fun z z_near => ?_⟩
      have split : y - x = (y - z) + (z - x) := by ring
      have triangle : |y - x| ≤ |y - z| + |z - x| := by
        calc |y - x| = |(y - z) + (z - x)| := by rw [← split]
          _ ≤ |y - z| + |z - x| := abs_triangle (y - z) (z - x)
      have abs_eq : |y - z| = |z - y| := abs_sub_comm y z
      have z_far : 1 / ((n : ℝ) + 1) < |z - x| := by linarith
      exact z_far
    -- Step 3: they cover `K`.
    have U_covers : ∀ y ∈ K, ∃ n, y ∈ U n := by
      intro y y_in
      have y_ne : y ≠ x := by
        intro y_eq
        rw [y_eq] at y_in
        exact x_out y_in
      have dist_pos : 0 < |y - x| := abs_pos.mpr (sub_ne_zero.mpr y_ne)
      obtain ⟨n, n_large⟩ := archimedean (1 / |y - x|)
      have inv_lt : 1 / |y - x| < (n : ℝ) + 1 := by linarith
      have y_far : 1 / ((n : ℝ) + 1) < |y - x| := (one_div_lt dist_pos (denom_pos n)).mp inv_lt
      exact ⟨n, y_far⟩
    have U_cover : IsOpenCover U K := ⟨U_open, U_covers⟩
    -- Step 4: a finite subcover, and the largest element `N` of `J`, or `0` if `J` is empty.
    obtain ⟨J, J_covers⟩ := K_compact ℕ U U_cover
    let N : ℕ := J.sup id
    have le_N : ∀ n ∈ J, n ≤ N := fun n n_mem => Finset.le_sup (f := id) n_mem
    -- Step 5: no point of `K` is at distance less than `1 / (N + 1)` from `x`.
    refine ⟨1 / ((N : ℝ) + 1), one_div_pos.mpr (denom_pos N), fun y y_near y_in => ?_⟩
    obtain ⟨n, n_mem, y_in_U⟩ := J_covers y y_in
    have y_far : 1 / ((n : ℝ) + 1) < |y - x| := y_in_U
    have n_le_N : (n : ℝ) ≤ N := Nat.cast_le.mpr (le_N n n_mem)
    have inv_le : 1 / ((N : ℝ) + 1) ≤ 1 / ((n : ℝ) + 1) :=
      one_div_le_one_div_of_le (denom_pos n) (by linarith)
    linarith
  exact compl_open

/-- The Heine–Borel theorem: a set of real numbers is compact exactly when it is closed and
bounded. -/
@[page theorem] theorem heine_borel :
    ∀ K : Set ℝ, IsCompactSet K ↔ IsClosedSet K ∧ IsBoundedSet K := by
  intro K
  constructor
  · intro K_compact
    exact ⟨compact_closed K_compact, compact_bounded K_compact⟩
  · intro ⟨K_closed, K_bdd⟩
    obtain ⟨M, abs_le_M⟩ := K_bdd
    let B := max M 0
    have M_le_B : M ≤ B := le_max_left M 0
    have B_nonneg : 0 ≤ B := le_max_right M 0
    have K_sub : K ⊆ {x | -B ≤ x ∧ x ≤ B} := by
      intro x x_in
      have abs_le_B : |x| ≤ B := le_trans (abs_le_M x x_in) M_le_B
      have lower : -B ≤ x := by linarith [neg_abs_le x]
      have upper : x ≤ B := by linarith [le_abs_self x]
      exact ⟨lower, upper⟩
    have interval_compact : IsCompactSet {x | -B ≤ x ∧ x ≤ B} :=
      closed_interval_compact (-B) B (by linarith)
    exact compact_of_closed_subset interval_compact K_closed K_sub

end MathMap
