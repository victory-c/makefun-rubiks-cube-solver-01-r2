# Wags Axis

An original, deterministic Rubik's Cube solver for the make.fun
rubiks-cube-solver-01-run-20261129 code bounty.

Repository: https://github.com/victory-c/makefun-rubiks-cube-solver-01-r2
License: MIT (SPDX-License-Identifier: MIT).

## Run

Requires Node.js 22.18 or newer. No packages, installation, network access,
external executables, pretrained data, or precomputed solution files.

    MAKEFUN_INPUT_DIR=/absolute/input \
    MAKEFUN_OUTPUT_DIR=/absolute/output node main.ts

The input directory contains i001/cube.txt through i010/cube.txt. Each file
is a 54-character URFDLB facelet string, nine stickers per face. Results are
written only to the output directory, as <instance>/solution.txt. Defaults
are /input and /output. The working directory need not be the repository.

    node test.mjs
    node test.mjs --stress

## Approach

The cube model constructs sticker permutations with integer 3D geometry,
then derives cubie moves. It does not embed somebody else's move tables.

Runtime breadth-first searches build exact admissible pattern databases:
corner twist/slice membership, edge flip/slice membership, twist/flip,
corner permutation/slice permutation, edge permutation/slice permutation,
and corner permutation/UD-edge partition. Coordinate move tables make the
search allocation-free except at phase-one endpoints.

The solver searches the standard two-phase subgroup using iterative
deepening, canonical ordering of commuting faces, short-suffix elimination,
and branch-and-bound against the shortest solution found. It divides a
fixed node allowance among phase-one depths rather than checking a clock.

Three spatial axes and both the state and its inverse give six search
views. Single-turn premoves diversify their bounded search trees. Moves
are mapped back to the original frame, combined across commuting opposite
faces, and replayed on the original cube before any answer is written.

All budgets and traversal orders are fixed. There is no clock-based
cutoff, unseeded randomness, input-specific answer cache, or network call.
This is a practical short-solution solver, not an optimality proof.

## Development and validation

Built from scratch by Wags in the recorded build session. The kit's starter
and checker were read to establish the protocol; no baseline solver source
was copied. The kit's baseline was executed separately for comparison.

Early practice results: first solver 637,656/1,000,000; six-view solver
715,552/1,000,000. The shipped kit baseline scored 564,967/1,000,000.
All of these practice runs solved all ten cubes. Final validation results
are recorded in VALIDATION.md. Practice scores do not predict a prize on
the fresh hidden final draw.

Experiments with larger corner pattern databases, all 24 spatial
orientations, alternative traversal orders, and deeper phase-one search
were measured and then removed when their runtime cost did not justify
the result. Their commits remain in repository history.

The published requirements returned a null README template; this document
therefore supplies the project, description, run instructions, and referral
information directly.

## make.fun

Bounty: https://make.fun/bounty/rubiks-cube-solver-01-run-20261129

Referral code: dsps50bd
https://make.fun/r/dsps50bd

make.fun may pay the account owner a referral bonus if you join and take
part, and a share if you win; it is not deducted from your winnings.
No fees, bets, fund transfers, registration, bundling, or submissions are
performed by this solver.
