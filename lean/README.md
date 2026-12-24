# MathMap (Lean)

One declaration per page, tagged `@[page definition|lemma|theorem|start]`.

## Versions

- Lean: 4.37.1 (`lean-toolchain`)
- mathlib: `v4.37.1`, revision `58f6e1abecd1dd1ec62c854c5c1d0aa266502bcf` (`lake-manifest.json`)

## Build

```
lake exe cache get   # prebuilt mathlib; do not compile it from source
lake build           # also runs the assertions in MathMap/Fixture.lean
```
