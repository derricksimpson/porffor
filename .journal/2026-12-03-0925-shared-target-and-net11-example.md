# Shared library target and .NET 11 example

**Date/Time:** 2026-12-03 09:25 (UTC-05:00)

## Summary

Added an official `porf shared` target that compiles an ES module entry into a Linux `.so` (plus a C header and a JSON manifest), and a minimal `net11/` example that calls such a library from a .NET 11 app, including NativeAOT publish.

## Change

- `compiler/lib.js` (new): signature extraction from TS annotations, export name validation, header and manifest generation, and the generated C shims (mutex, thread-local error and string buffers, UTF-8 marshalling, guarded calls, `porf_lib_*` control functions).
- `compiler/modules.js`, `parse.js`, `codegen.js`, `render.js`, `index.js`: roots the entry's exports in a `#lib_exports` table, renders shims instead of `main()`, builds with `-fPIC -fvisibility=hidden -pthread -shared`, writes `.h` and `.json` next to the `.so`.
- `runtime/index.js`: `shared` command, `--lib-prefix`, short errors for interface problems; a library with no exported functions is an error.
- `net11/`: `lib/mylib.ts`, `build.sh`, `net11.csproj` (net11.0, PublishAot), `MyLib.cs` (LibraryImport bindings and a friendly wrapper), `Program.cs`.

Verified in WSL (Ubuntu, gcc 13.3, .NET 11.0.100-rc.3): C host tests for all type kinds, errors, threads and GC stress; `dotnet run` and `dotnet publish` (NativeAOT) of `net11/` both print the expected output.

## Decisions

- Exports come from the entry module's ES exports, symbols are named after the export (optionally prefixed) via asm labels, so no generated name can clash.
- Failed calls never exit the process: they return 0/NaN/NULL and set `porf_lib_last_error()`. Hardening the remaining `exit()` paths is deferred.
- Linux only for now; Windows DLL output is a later milestone.
- `net11/.gitattributes` forces LF for shell scripts (the working copy uses CRLF through autocrlf).
