# Validation

All results below were produced during the recorded build session, not
estimated or substituted for execution. No browser UI is part of this
program/v1 code bounty; the executable and sealed cube checker are the
relevant play-test surface.

## Practice set

The kit's sealed scorer returned:

    score:      727974 / 1000000
    passed:     1
    answered:   10
    instances:  10

Solution lengths, in instance order:

    16 17 18 20 17 19 20 19 20 17

The kit's shipped house baseline was executed separately and scored
564967 on the same practice set. This is a local comparison only, not a
claim about placement or the unknown final draw.

The final search configuration's direct practice run took 18.85 seconds
and approximately 113016 KiB peak RSS on this machine. Measurements vary
with host load. Search answers do not: budgets count nodes, not elapsed
time. The executable itself never reads a clock.

## Sandbox simulation

Two explicit executions used the kit's pinned Node 22.23.4 image with:

- Only files exported from the committed Git snapshot at /bot.
- Every snapshot file mode 0444, every directory 0555, mounted read-only.
- The practice input mounted read-only at /input.
- A fresh root-owned, mode-0777 output mount at /output.
- Read-only container root filesystem; no network; cwd /.
- User/group 65534:65534; 1 CPU; 512 MiB, no swap; 64 processes.
- A 256 MiB /tmp tmpfs.
- env -i with only the harness's path, locale, timezone and directory env.
- timeout 60s /usr/local/bin/node /bot/main.ts.

Both exited 0, stdout was empty, all ten solution files were scored, and
all output-file SHA-256 values matched between executions. Container wall
times were 19.420 and 21.430 seconds. Both scored 727974 with passed=1.

The kit's grade-local and check commands are also run on the final pushed
commit. Their final commit, status, hashes and any version caveat are
recorded in the handoff report beside the repository.

## Regression coverage

    node test.mjs
    node test.mjs --stress

The regular suite checks all 18 moves and their inverses, facelet
roundtrips, three-axis relabelling, cube inverses, orientation invariants,
coordinate-table transitions, phase-two permutation transitions, invalid
text, solved/short scrambles, and 1000 random move-simplification identities.

The stress suite solved 100 independently generated 16-to-18-turn cubes
with no adjacent same-face turns. Every solution was replayed successfully.
Mean solution length: 18.01; maximum: 21. Entire test invocation: 143.00
seconds and 103040 KiB peak RSS. This is a developer regression over 100
cubes, not the ten-cube competition execution.

A separate cross-check compared 1000 random 30-move sequences from the
original geometric model against the kit checker's cube implementation;
every resulting 54-facelet string matched.

## Reproduce with the official kit

From inside the unpacked kit (replace the repository path):

    node cli/makefun.mjs check --kit . --repo /absolute/repository
    node cli/makefun.mjs grade-local --kit . --bot /absolute/repository --driver docker

Docker must be usable by the invoking account. On this build host it
required sudo. The process driver was exercised earlier as well, but it
does not replace the read-only Docker validation above.

The kit warns that the grading harness host's Node version differs from
the server's; the entry image itself is pinned Node 22.23.4. Consequently a
local result hash is not asserted to equal the server's result hash.
