# High Level Rules

- Start each task by reading the applicable project guidance, checking the working tree, and reviewing the source layout and relevant journal entries.
- Preserve unrelated changes, including modified, deleted, and untracked files.
- Only start, run, preview, or access Porffor when the user explicitly asks.
- Keep `.env`, `.dev.vars`, and sensitive or security directories out of reads and searches.

# Repository layout

Porffor compiles JavaScript ahead of time through an intermediate representation to C.

- For changes to the `porf` command, start at `runtime/index.js`. Node.js compatibility modules live under `runtime/node/`.
- For compiler changes, start at `compiler/index.js`. Follow `compiler/parse.js`, `compiler/codegen.js`, and `compiler/render.js` for parsing, IR generation, and C output respectively. Built-in implementations live under `compiler/builtins/`.
- Conformance tooling lives in `test262/` and benchmarks live in `bench/`. Consult `.github/workflows/ci.yaml` for the self-hosted test command and its prerequisites.

# Tools

## Source / src

Use the `src` skill for source discovery. Start with `src` at the repository root for a folder overview. Narrow content searches by directory and glob, use `--context` to limit output, and batch related file reads with `--lines`.

```sh
src -d compiler --find 'codegen' --glob 'index.js' --context 2
src --lines "compiler/index.js:1:12 runtime/index.js:1:12"
```

## Journal / journal

Use the `journal` skill at the start of each task. Run `journal --summary` from the repository root to review prior work. Use `journal --full --files <entry-id>` to read a matching entry. The tool checks `./.journal` first, then `./journal`, relative to the working directory. If a subproject has its own journal, review it from that subproject as well.

For every run that changes code, write a root entry at `.journal/YYYY-MM-DD-HHmm-short-summary.md` using the current date and 24-hour time. Include a `**Date/Time:** YYYY-MM-DD HH:MM (UTC±offset)` line with the actual UTC offset. Use the headings `Summary`, `Change`, and `Decisions` to record what changed and why. Documentation-only and read-only tasks need an entry only when the user requests one.
