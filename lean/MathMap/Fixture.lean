import Mathlib.Algebra.Order.Archimedean.Real.Basic
import Mathlib.Analysis.Normed.Field.Basic
import Mathlib.Data.Finset.Lattice.Fold
import Mathlib.Data.Finset.Max
import Mathlib.MeasureTheory.MeasurableSpace.Defs
import Mathlib.Order.OrderIsoNat
import Mathlib.Order.SetNotation
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Topology.Defs.Filter
import MathMap.Guard

/-! Tiny fake pages, asserted on at build time. -/

namespace MathMap.Fixture

@[page definition] def A : Prop := True
@[page lemma] theorem b : A := trivial
run_cmd do
  let pages := MathMap.getPages (← Lean.getEnv)
  unless pages.contains (`MathMap.Fixture.A, .definition) do throwError "A not registered"
  unless pages.contains (`MathMap.Fixture.b, .lemma) do throwError "b not registered"

theorem helper : A := b                       -- not a page
@[page theorem] theorem c : A := helper       -- reaches b only through helper
@[page definition] def D : Prop := A ∧ A
run_cmd do
  let env ← Lean.getEnv
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.c
  unless s == #[`MathMap.Fixture.A] do throwError "c statement deps: {s}"
  unless p == #[`MathMap.Fixture.b] do throwError "c proof deps: {p}"
  let ⟨s, p⟩ := MathMap.pageDeps env `MathMap.Fixture.D
  unless s == #[`MathMap.Fixture.A] && p.isEmpty do throwError "D deps: {s} {p}"

/-- error: `MathMap.Fixture.b` is already a page -/
#guard_msgs in attribute [page theorem] b

/-! ### The guard -/

open Lean

def violations (page : Name) : CoreM (Array String) := do
  let env ← getEnv
  let some (_, kind) := (getPages env).find? (·.1 == page) | throwError "{page} is not a page"
  return pageViolations env page kind

/-- Checks that `page` is refused and that some violation names `culprit`. -/
def assertRefused (page culprit : Name) : CoreM Unit := do
  let found ← violations page
  unless found.any fun v => (v.splitOn s!"`{culprit}`").length > 1 do
    throwError "{page} should be refused for {culprit}, but its violations are {found}"

def assertAllowed (page : Name) : CoreM Unit := do
  let found ← violations page
  unless found.isEmpty do throwError "{page} should be allowed, but its violations are {found}"

/-! Refused: each family of forbidden notions. -/

@[page lemma] theorem usesMonotone : ∃ f : ℕ → ℕ, ∀ n, f n ≤ f (n + 1) :=
  have mono : Monotone fun n : ℕ => n := fun _ _ h => h
  ⟨fun n => n, fun n => mono (Nat.le_succ n)⟩
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesMonotone ``Monotone

@[page lemma] theorem usesBddAbove (S : Set ℝ) (h : ∃ b, ∀ x ∈ S, x ≤ b) : ∃ b, ∀ x ∈ S, x ≤ b :=
  have bdd : BddAbove S := h
  bdd
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesBddAbove ``BddAbove

@[page lemma] theorem usesIsLUB (S : Set ℝ) (s : ℝ) (h : IsLUB S s) : ∀ x ∈ S, x ≤ s := h.1
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesIsLUB ``IsLUB

@[page lemma] theorem usesTendsto : ∃ f : ℕ → ℕ, f 0 = 0 :=
  have _lim : Filter.Tendsto (fun n : ℕ => n) ⊥ ⊥ := le_rfl
  ⟨fun n => n, rfl⟩
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesTendsto ``Filter.Tendsto

@[page lemma] theorem usesIsOpen (U : Set ℝ) (h : IsOpen U) : IsOpen U := h
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesIsOpen ``IsOpen

@[page lemma] theorem usesIsCompact (K : Set ℝ) (h : IsCompact K) : IsCompact K := h
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesIsCompact ``IsCompact

@[page lemma] theorem usesSSup (S : Set ℝ) : ∃ s, s = sSup S := ⟨_, rfl⟩
run_cmd Elab.Command.liftCoreM do
  assertRefused ``usesSSup ``sSup
  assertRefused ``usesSSup ``Real.instSupSet

@[page lemma] theorem usesNorm (x : ℝ) : ‖x‖ = ‖x‖ := rfl
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesNorm ``Norm.norm

@[page lemma] theorem usesMeasurable {α : Type} [MeasurableSpace α] (S : Set α)
    (h : MeasurableSet S) : MeasurableSet S := h
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesMeasurable ``MeasurableSet

@[page lemma] theorem usesIsCauSeq (a : ℕ → ℝ) (h : IsCauSeq abs a) : IsCauSeq abs a := h
run_cmd Elab.Command.liftCoreM <| assertRefused ``usesIsCauSeq ``IsCauSeq

@[page lemma] theorem usesIsLeast (S : Set ℝ) (s : ℝ) (h : IsLeast S s) : s ∈ S := h.1
@[page lemma] theorem usesIsGreatest (S : Set ℝ) (s : ℝ) (h : IsGreatest S s) : s ∈ S := h.1
run_cmd Elab.Command.liftCoreM do
  assertRefused ``usesIsLeast ``IsLeast
  assertRefused ``usesIsGreatest ``IsGreatest

@[page lemma] theorem usesIUnion (U : ℕ → Set ℝ) : ⋃ i, U i = ⋃ i, U i := rfl
@[page lemma] theorem usesIInter (U : ℕ → Set ℝ) : ⋂ i, U i = ⋂ i, U i := rfl
@[page lemma] theorem usesSUnion (F : Set (Set ℝ)) : ⋃₀ F = ⋃₀ F := rfl
@[page lemma] theorem usesSInter (F : Set (Set ℝ)) : ⋂₀ F = ⋂₀ F := rfl
run_cmd Elab.Command.liftCoreM do
  assertRefused ``usesIUnion ``Set.iUnion
  assertRefused ``usesIInter ``Set.iInter
  assertRefused ``usesSUnion ``Set.sUnion
  assertRefused ``usesSInter ``Set.sInter

-- The library's own version of "every sequence has a monotone subsequence".
@[page lemma] theorem citesMonotoneSubsequence (a : ℕ → ℝ) : ∃ g : ℕ ↪o ℕ,
    (∀ m n, m < n → a (g m) ≤ a (g n)) ∨ ∀ m n, m < n → ¬a (g m) ≤ a (g n) :=
  exists_increasing_or_nonincreasing_subseq (· ≤ ·) a
run_cmd Elab.Command.liftCoreM <|
  assertRefused ``citesMonotoneSubsequence ``exists_increasing_or_nonincreasing_subseq

-- The Archimedean property under its library names, instead of the page that states it.
@[page lemma] theorem citesExistsNatGt (x : ℝ) : ∃ n : ℕ, x < n := exists_nat_gt x
@[page lemma] theorem citesExistsNatOneDivLt (ε : ℝ) (hε : 0 < ε) : ∃ n : ℕ, 1 / (n + 1 : ℝ) < ε :=
  exists_nat_one_div_lt hε
@[page lemma] theorem usesNatCeil (x : ℝ) : ∃ n : ℕ, x ≤ n := ⟨⌈x⌉₊, Nat.le_ceil x⟩
@[page lemma] theorem usesNatFloor (x : ℝ) : ∃ n : ℕ, x < n + 1 := ⟨⌊x⌋₊, Nat.lt_floor_add_one x⟩
run_cmd Elab.Command.liftCoreM do
  assertRefused ``citesExistsNatGt ``exists_nat_gt
  assertRefused ``citesExistsNatOneDivLt ``exists_nat_one_div_lt
  assertRefused ``usesNatCeil ``Nat.ceil
  assertRefused ``usesNatFloor ``Nat.floor

/-! Refused: ways of reaching a forbidden notion. -/

@[page definition] def DefinedByMonotone (f : ℕ → ℕ) : Prop := Monotone f
run_cmd Elab.Command.liftCoreM <| assertRefused ``DefinedByMonotone ``Monotone

theorem monotoneHelper : ∃ f : ℕ → ℕ, ∀ n, f n ≤ f (n + 1) :=      -- not a page
  have mono : Monotone fun n : ℕ => n := fun _ _ h => h
  ⟨fun n => n, fun n => mono (Nat.le_succ n)⟩
@[page lemma] theorem monotoneThroughHelper : ∃ f : ℕ → ℕ, ∀ n, f n ≤ f (n + 1) := monotoneHelper
run_cmd Elab.Command.liftCoreM <| assertRefused ``monotoneThroughHelper ``Monotone

-- The proof term names only the library's theorem, not `StrictMono`.
@[page lemma] theorem citesTheoremAboutStrictMono (f : ℕ → ℕ) (h : ∀ n, f n < f (n + 1)) :
    f 0 < f 5 := strictMono_nat_of_lt_succ h (by omega)
run_cmd Elab.Command.liftCoreM do
  assertRefused ``citesTheoremAboutStrictMono ``strictMono_nat_of_lt_succ
  assertRefused ``citesTheoremAboutStrictMono ``StrictMono

axiom assumed : (1 : ℕ) = 2
@[page lemma] theorem fromAxiom : (1 : ℕ) = 2 := assumed
@[page start] theorem startFromAxiom : (1 : ℕ) = 2 := assumed
run_cmd Elab.Command.liftCoreM do
  assertRefused ``fromAxiom ``assumed
  assertRefused ``startFromAxiom ``assumed

-- Not tagged, because they stand for real pages and would be exported.
theorem _root_.MathMap.GuardTest.citesFixture : A := b
theorem _root_.MathMap.GuardTest.helper : A := b
theorem _root_.MathMap.GuardTest.throughHelper : True := MathMap.GuardTest.helper
run_cmd do
  let env ← getEnv
  for (page, kind) in [(``GuardTest.citesFixture, PageKind.lemma),
      (``GuardTest.throughHelper, .theorem), (``GuardTest.citesFixture, .start)] do
    unless (pageViolations env page kind).any fun v => (v.splitOn "`MathMap.Fixture.b`").length > 1 do
      throwError "{page} rests on a fixture and should be refused"

run_cmd do
  if (startViolations `MathMap.another_axiom .start).isEmpty then
    throwError "an unlisted starting point should be refused"
  unless (startViolations `MathMap.another_axiom .lemma).isEmpty do
    throwError "a lemma need not be a listed starting point"
  for n in [`MathMap.real_ordered_field, `MathMap.lub_property, `MathMap.archimedean] do
    unless (startViolations n .start).isEmpty do throwError "{n} is a starting point"

/-! Allowed. -/

@[page start] theorem startUsesIsLUB : ∃ s : ℝ, ∀ x ∈ ({0} : Set ℝ), x ≤ s :=
  have lub : IsLUB ({0} : Set ℝ) 0 := isLUB_singleton
  ⟨0, fun _ hx => lub.1 hx⟩
@[page start] theorem startCitesExistsNatGt (x : ℝ) : ∃ n : ℕ, x < n := exists_nat_gt x
@[page lemma] theorem citesStart : ∃ s : ℝ, ∀ x ∈ ({0} : Set ℝ), x ≤ s := startUsesIsLUB
run_cmd Elab.Command.liftCoreM do
  assertAllowed ``startUsesIsLUB
  assertAllowed ``startCitesExistsNatGt
  assertAllowed ``citesStart

def double : ℕ → ℕ
  | 0 => 0
  | n + 1 => double n + 2

@[page lemma] theorem usesElementarySets (F U : Set ℝ) (s : Finset (Option ℕ)) (x : ℝ)
    (hx : x ∉ F) :
    x ∈ Fᶜ ∧ F ∩ U ⊆ {y | y ∈ U ∧ |y| ≤ max |y| 1} ∧ none ∈ insert none (s ∪ s.image id) ∧
      min x 1 ≤ x ∧ ∀ n, double n = 2 * n := by
  refine ⟨hx, fun y hy => ⟨hy.2, le_max_left _ _⟩, by simp, min_le_left _ _, fun n => ?_⟩
  induction n with
  | zero => rfl
  | succ n ih => rw [double, ih]; omega
run_cmd Elab.Command.liftCoreM <| assertAllowed ``usesElementarySets

@[page lemma] theorem usesSetBuilderUnion (U : ℕ → Set ℝ) (x : ℝ) (hx : x ∈ U 0) :
    x ∈ {x | ∃ i, x ∈ U i} := ⟨0, hx⟩
run_cmd Elab.Command.liftCoreM <| assertAllowed ``usesSetBuilderUnion

@[page lemma] theorem usesAutomation (x y : ℝ) (hx : 0 < x) (hxy : x < y) :
    x / y < 1 ∧ (x + y) / 2 < y ∧ 1 / x * x = 1 ∧ 0 < x * y + x ^ 2 ∧ 2 * x * y ≤ x ^ 2 + y ^ 2 ∧
      ¬∀ z : ℝ, z ≤ x := by
  have hy : 0 < y := by linarith
  refine ⟨?_, by linarith, by field_simp, by positivity, by nlinarith [sq_nonneg (x - y)], ?_⟩
  · field_simp
    simpa using hxy
  · push Not
    exact ⟨y, hxy⟩
run_cmd Elab.Command.liftCoreM <| assertAllowed ``usesAutomation

@[page lemma] theorem usesFiniteMaximum (s : Finset ℕ) (hs : s.Nonempty) (f : ℕ → ℝ) :
    ∃ M, ∃ m, ∀ i ∈ s, f i ≤ M ∧ i ≤ m :=
  ⟨s.sup' hs f, s.max' hs, fun i hi => ⟨s.le_sup' f hi, s.le_max' i hi⟩⟩
run_cmd Elab.Command.liftCoreM <| assertAllowed ``usesFiniteMaximum

-- `Real.normedField` lives under `Mathlib.Analysis`, but is only the route to the product here.
@[page lemma] theorem usesInstance (x y : ℝ) :
    @HMul.hMul ℝ ℝ ℝ (@instHMul ℝ Real.normedField.toField.toMul) x y = y * x := mul_comm x y
run_cmd Elab.Command.liftCoreM do
  let some info := (← getEnv).find? ``usesInstance | throwError "no usesInstance"
  unless info.type.getUsedConstants.contains ``Real.normedField do
    throwError "usesInstance no longer contains `Real.normedField`"
  assertAllowed ``usesInstance

-- A name that mathlib has dropped or moved would silently stop being refused.
run_cmd do
  let env ← getEnv
  for c in forbiddenConstants do
    unless env.contains c do throwError "forbidden constant `{c}` does not exist"

end MathMap.Fixture
