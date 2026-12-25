# solid-number-flow

## 0.6.0

### Minor Changes

- [#11](https://github.com/Blankeos/solid-number-flow/pull/11) [`9a20c01`](https://github.com/Blankeos/solid-number-flow/commit/9a20c01ed2d95630256492e2be553b1953552b0b) Thanks [@Blankeos](https://github.com/Blankeos)! - feat: works with Solid 2. Your numbers now roll on `solid-js` 2 and `@solidjs/web`. Still on Solid 1? Stay on `solid-number-flow@0.5`.

  - `onAnimationsFinish` fires now, and `onAnimationsStart` fires once instead of twice.
  - Take away an option like `trend` or `plugins` and it goes back to its default.

### Patch Changes

- [#11](https://github.com/Blankeos/solid-number-flow/pull/11) [`769dabc`](https://github.com/Blankeos/solid-number-flow/commit/769dabc5cf5ed512fc24ffc4884d713ff887e016) Thanks [@Blankeos](https://github.com/Blankeos)! - fix: `useCanAnimate` tells the truth. It always came back empty before. Now you get a real `true` or `false`.

## 0.5.5

### Patch Changes

- [`bd2b5b9`](https://github.com/Blankeos/solid-number-flow/commit/bd2b5b94154916375c07222e06cc2d968edf8741) Thanks [@Blankeos](https://github.com/Blankeos)! - fix: removed `catalog:` in package (it was bad).

## 0.5.4

### Patch Changes

- [`9f25fa3`](https://github.com/Blankeos/solid-number-flow/commit/9f25fa3f6a6aa64e635a9869afa6357d7b32afc1) Thanks [@Blankeos](https://github.com/Blankeos)! - fix: isolate prop now works.

- [`9f25fa3`](https://github.com/Blankeos/solid-number-flow/commit/9f25fa3f6a6aa64e635a9869afa6357d7b32afc1) Thanks [@Blankeos](https://github.com/Blankeos)! - chore: monorepo.

- [`9f25fa3`](https://github.com/Blankeos/solid-number-flow/commit/9f25fa3f6a6aa64e635a9869afa6357d7b32afc1) Thanks [@Blankeos](https://github.com/Blankeos)! - fix: Compatibility with number-flow@0.5.8. fixes #7

- [`9f25fa3`](https://github.com/Blankeos/solid-number-flow/commit/9f25fa3f6a6aa64e635a9869afa6357d7b32afc1) Thanks [@Blankeos](https://github.com/Blankeos)! - chore: better docs, source in biome, more examples.

## 0.5.3

### Minor Changes

- [#5](https://github.com/Blankeos/solid-number-flow/pull/5) [`040cd79`](https://github.com/Blankeos/solid-number-flow/commit/040cd792917b7041baba213e66603b820bb3992d) Thanks [@Blankeos](https://github.com/Blankeos)! - feat: Upgraded compatibility with v0.5.3 number-flow.

### Patch Changes

- [#5](https://github.com/Blankeos/solid-number-flow/pull/5) [`040cd79`](https://github.com/Blankeos/solid-number-flow/commit/040cd792917b7041baba213e66603b820bb3992d) Thanks [@Blankeos](https://github.com/Blankeos)! - chore: Improved linting.

## 0.3.3

### Patch Changes

- chore: Add max as contributor.

- feat: Added support for non-parts props. Fixes #3 [`#3`](https://github.com/Blankeos/solid-number-flow/issues/3)

- docs: Added examples for trend and continuous.

- fix: Non parts props work + examples in docs. [`#4`](https://github.com/Blankeos/solid-number-flow/pull/4) Thanks @blankeos!

## 0.3.2

### Patch Changes

- chore: Updated deps, npm keywords, better landing page.

## 0.3.1

### Patch Changes

- fix: formatting and locales [`#2`](https://github.com/Blankeos/solid-number-flow/pull/2) Thanks @blankeos!

- fix: don't define more than once [`#1`](https://github.com/Blankeos/solid-number-flow/pull/1) Thanks @brenelz!

- chore: more docs on site and readme.

## 0.3.0

### Patch Changes

- fix: Bug fixes on ssr.

- chore: Better dev environment, docs, landing, and tests.

- feat: Finished port + landing page.

- chore: Codebase formatting.
