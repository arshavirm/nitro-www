# Command-line use

The `nitro` command compiles one or more Nitro source files and follows their imported sibling modules. By default, it prints LLVM IR. With `-c`, it writes a native object file instead. Linking an object file into an executable or library is a separate step.

The project orchestrator also provides `nitro new`, `nitro build`, `nitro clean`, `nitro run`, and `nitro toolchain list|show`. See [Projects and builds](project-system.md) for the project layout, `nitro_build` TOML format, and target toolchain profiles.

## Install and check the command

Install the Python implementation:

```console
python -m pip install nitro-python
```

Confirm the command is available and inspect its built-in help:

```console
nitro --version
nitro --help
```

## Compile to LLVM IR

An entry point is selected by name with `--entry`. For example, given `hello.nitro`:

```nitro
entry hello {
    i32 answer = 6 * 7;
}
```

Print its LLVM IR:

```console
nitro --entry hello hello.nitro
```

Nitro has no implicit `main` entry. A source set with entry points must be compiled by selecting one. A source set with no entries can be compiled without `--entry`; use `-l` when you want to ignore entries that are present.

## Write a native object file

Use `-c` to emit an object file. For one root source file, the default output is a `.o` file beside that source. Use `-o` to choose a path; the output filename stem also becomes the LLVM module name:

```console
nitro -c --entry hello -o build/hello.o hello.nitro
```

Select a target triple with `--target` or its alias `--target-triple`. Optimization flags apply to object output; the default is level 0, and `-O` means level 2:

```console
nitro -c -O2 --target x86_64-pc-linux-gnu --entry hello -o hello.o hello.nitro
```

`-O0`, `-O1`, `-O2`, and `-O3` choose a level directly. The equivalent long form is `--opt-level LEVEL`, where `LEVEL` is from 0 through 3.

## Compile a library

Use `-l` or `--library` to ignore all declared entry points. This mode is useful when producing an object for later linking:

```console
nitro -c -l -o libmath.o math.nitro
```

The compiler emits an object file; it does not create an archive or shared library. Use the platform's linker or library tools for that step.

## Options

| Option | Meaning |
| --- | --- |
| `SOURCE [SOURCE ...]` | Root `.nitro` files to compile. Imported sibling modules are loaded automatically. |
| `--entry NAME` | Select the program entry point. Ignored in library mode. |
| `-c`, `--emit-object` | Emit a native object file instead of printing LLVM IR. |
| `-o FILE`, `--output FILE` | Choose the object path and set the LLVM module name from its filename stem. Requires `-c`. |
| `--target TRIPLE`, `--target-triple TRIPLE` | Set the LLVM target triple. |
| `--env NAME=TYPE:VALUE` | Supply a typed value to `$env`; may be repeated. |
| `-O`, `-O0` through `-O3` | Set object optimization level; bare `-O` selects level 2. |
| `--opt-level LEVEL` | Set object optimization level from 0 through 3. |
| `-l`, `--library` | Ignore entry points and compile in library mode. |
| `--color auto\|always\|never` | Choose whether status messages use terminal colors. `auto` is the default. |
| `-v`, `--verbose` | Show module-loading and compilation status. |
| `-q`, `--quiet` | Suppress successful output and status messages. Errors are still shown. |
| `--version` | Print the compiler version. |
| `-h`, `--help` | Print command help. |

Examples:

```console
nitro --help
nitro --entry hello hello.nitro
nitro -c -O2 --target x86_64-pc-linux-gnu --entry hello -o hello.o hello.nitro
nitro -c -l -o libmath.o math.nitro
```

## Diagnostics

Errors are written to standard error. Lexer and parser errors include the source path, line, column, source line, and a caret pointing to the problem. Module-loading errors identify the file or import that failed. Some later semantic and code-generation errors currently provide a module-level diagnostic rather than a precise source location. Status and error labels are colored when output is a terminal; use `--color never` to disable color or `--color always` to force it.

Use `-v` to see imported modules as they load. Use `-q` in scripts when only errors should be printed.

## Compile-time environment values

Provide `$env` values with the repeatable `--env NAME=TYPE:VALUE` option. The type is a Nitro type and the value is parsed as a value of that type:

```console
nitro --env BUILD_NUMBER=u32:17 --entry start app.nitro
```

Use quotes in the shell when a value contains spaces or shell punctuation, for example `--env LABEL='u8[]:"night build"'`.
