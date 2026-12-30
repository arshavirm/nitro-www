# Introduction

Nitro is a statically typed, C-like systems programming language. Its syntax includes explicit primitive types, pointers, composite types, functions, and direct control flow. The current compiler is a Python implementation built with llvmlite. It can produce LLVM IR and native object files; a separate linker is needed to produce a final executable.

This manual covers the currently implemented core language. It does not define a standard library, preprocessor, attributes, or a complete executable-linking workflow.

> **Development status:** Nitro is in public review. The language and compiler are functional, but both are still developing. Syntax and behavior may change as feedback is collected, so treat this manual as a description of the current design rather than a promise of a stable release.

## Start with the compiler

The recommended way to install the Python implementation is with [pipx](https://pipx.pypa.io/), which installs the `nitro` command in an isolated environment. Install pipx first if needed, then run:

```console
pipx install nitro-python
```

You can also install Nitro into the active Python environment with pip:

```console
python -m pip install nitro-python
```

The `nitro` command prints LLVM IR by default. Since Nitro has no implicit C `main`, select a declared entry point explicitly:

```console
nitro --entry hello hello.nitro
```

Use `-c` to write a native object file, and `-l` to compile a library while ignoring entry points:

```console
nitro -c --entry hello -o hello.o hello.nitro
nitro -c -l -o libhello.o hello.nitro
```

See [Command-line use](command-line.md) for the full option reference and examples.

## Program model

Each `.nitro` source file is a module named after its file stem. Symbols are private to their module unless declared with `export`; `import` makes exported modules or members available elsewhere. Nested `module` blocks create namespaces inside a source file. `expose` and `foreign` connect Nitro declarations to symbols from other languages or the surrounding program.

An `entry` block declares a no-argument, no-return program entry point. The compiler selects one by name when producing a program object. Entry points cannot be called from Nitro code and retain their declared external symbol names.

## Compilation model

The compiler processes source in these stages:

1. It reads UTF-8 source and skips an optional first-line shebang (`#!`).
2. The lexer converts characters into tokens and rejects invalid tokens.
3. The parser checks syntax and builds an abstract syntax tree.
4. The compiler resolves modules and symbols, checks supported types and operations, and builds LLVM IR.
5. When requested, LLVM verifies and optimizes the IR, then emits a native object file for the selected target.

Optimization applies to native object output. Nitro currently emits IR or object files; executable linking is a separate step.

## Core concepts

- **Values and types:** Nitro includes integer, floating-point, boolean, character, string, and null values, with explicit primitive types such as `i32`, `f64`, and `bool`.
- **Variables:** Declarations put the type before the name. `const`, `volatile`, pointers, arrays, and alignment annotations modify declarations.
- **Expressions:** Arithmetic, comparisons, logical operations, bit shifts, and equal-size reinterpret casts build expressions.
- **Functions:** `func` declares a typed function. Function types can describe callbacks and foreign functions. Generic functions create specialized variants for chosen type arguments.
- **Composite types:** Structs group fields, unions overlap fields, and enums use an explicitly chosen integer type and explicit member values. Structs and unions can also be generic.
- **Control flow:** `if` and `else` select branches, while `match` and `case` select a block by value. `while`, `loop`, and `for` repeat blocks. Braces create scopes, and loops support `break` and `continue`.
- **Comments:** `//` starts a line comment, and `/* ... */` encloses a block comment.

## A small program

```nitro
entry hello {
    i32 answer = 6 * 7;
}
```

Compile the selected entry to LLVM IR with `nitro --entry hello hello.nitro`. For type declarations and syntax details, continue to the [language reference](primitive-types-and-values.md).
