# Python compiler API

The `nitro_python` package provides a reusable `Compiler` facade for applications that compile several inputs with the same target and compile-time environment. The original module-level helpers remain available for small scripts and existing integrations.

## Reuse compiler options

```python
from nitro_python import Compiler, CompilerOptions

compiler = Compiler(CompilerOptions(
    module_name="mathlib",
    target_triple="x86_64-pc-linux-gnu",
    env={"BUILD_NUMBER": ("u32", "17")},
))

module = compiler.compile_source(
    "entry start { u32 build = $env(\"BUILD_NUMBER\"); }",
    module_name="app",
    entry_name="start",
)
compiler.verify(module)
object_bytes = compiler.emit_object(module, optimization=2)
```

`CompilerOptions.module_name` names the generated LLVM module. A `target_triple` applies to IR generation and object emission. `env` maps names to typed values as `(type_name, value_text)` pairs; for example, `("u32", "17")`. A warning handler may be provided to receive `#warn` messages.

`compile_source()` compiles one source string. `compile_sources()` accepts a mapping of module names to source text, and `compile_programs()` accepts already parsed `Program` values. Pass `library_mode=True` to ignore entry points. When compiling a program with entries, pass its selected `entry_name`.

## One-shot helpers

For direct access to individual compiler stages, use the functions exported by `nitro_python`:

```python
from nitro_python import compile_source, verify_module, compile_module

module = compile_source(
    "entry start { i32 value = 3 * 7; }",
    module_name="app.nitro",
    entry_name="start",
)
verify_module(module)
object_bytes = compile_module(module, optimization=2)
```

`compile_module()` accepts an optional target triple and optimization level from 0 through 3. `compile_source()`, `compile_sources()`, and `compile_programs()` accept target and typed `$env` values. `compile_programs()` also accepts a warning callback.

`CodeGenerator` remains exported for lower-level use. Most integrations should use `Compiler` or the one-shot helpers so the API does not depend on internal code-generation methods.
