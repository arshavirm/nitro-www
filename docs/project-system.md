# Nitro projects and builds

The Nitro project system organizes source files, build options, dependencies, target toolchains, and project commands. It runs the compiler as a build orchestrator; direct compilation with `nitro SOURCE...` remains available.

## Create a project

Run `nitro new` with a directory name:

```console
nitro new hello-nitro
cd hello-nitro
```

The command creates this layout and adds `.build/` to `.gitignore`:

```text
hello-nitro/
  nitro_build
  .gitignore
  src/
    main.nitro
  .build/
```

`nitro_build` is a TOML file with no required filename extension. `src` is the default source root. `.build` contains compiler outputs, incremental state, and downloaded package sources.

## Configure a project

```toml
[project]
name = "hello-nitro"
author = ""
license = "MIT"
version = "0.1.0"
project_url = ""
source_dir = "src"

[options]
entry = "main"
library = false
optimization = 0
# target = "x86_64-pc-windows-msvc"

[dependencies]
subprojects = []
packages = {}

[scripts]
pre_build = []
post_build = []

[commands]
# docs = ["mkdocs", "build"]
```

`project.license` is an SPDX license identifier. `project.source_dir` is relative to the project root and must stay inside it. Build options choose the program entry, library mode, optimization level from 0 through 3, optional LLVM target triple, and optional output name. The output is placed under `.build`.

Sub-project builds are not implemented yet; leave `dependencies.subprojects` empty.

## Build scripts

Use `[scripts]` to run commands before and after compilation:

```toml
[scripts]
pre_build = [["python", "tools/generate.py"]]
post_build = [["python", "tools/package.py"]]
```

Each command is an argv array passed directly to the process, without a shell. A single command may also be written as a flat array, such as `pre_build = ["python", "tools/generate.py"]`. Multiple commands use an array of argv arrays. Strings support `{project_root}`, `{source_dir}`, `{build_dir}`, `{target}`, `{output}`, and `{toolchain}` substitutions.

Scripts run with the project root as the working directory. They also receive `NITRO_PROJECT_DIR`, `NITRO_SOURCE_DIR`, `NITRO_BUILD_DIR`, `NITRO_TARGET`, `NITRO_OUTPUT`, and `NITRO_TOOLCHAIN` environment variables. Pre-build scripts run before source discovery, so they can generate Nitro files. Post-build scripts run after a successful or cached build. A nonzero script exit code fails the build.

## Packages

Packages are other Nitro projects used as libraries. They are resolved during a project build and stored under `.build/packages`; package source files remain outside the consumer's `src` directory. A package project must set `options.library = true`. Nitro finds package modules through the normal `import` declarations, using each module filename as its module name. Imported package modules are compiled into the consumer's output.

Local packages use a path relative to the consuming project root:

```toml
[dependencies.packages]
math = { path = "../nitro-math" }
```

An HTTP(S) URL must point to a ZIP or tar archive containing one Nitro project. Add a checksum to pin and verify the downloaded archive:

```toml
[dependencies.packages]
math = { url = "https://example.org/nitro-math-1.2.0.zip", sha256 = "<64 lowercase hex digits>" }
```

Git repositories are also supported. A revision is recommended for repeatable builds:

```toml
[dependencies.packages]
math = { git = "https://example.org/nitro-math.git", rev = "v1.2.0" }
```

The `sha256` field applies to URL archives; `rev` applies to Git packages. A URL package can omit `sha256`, but then the URL should identify immutable content. Existing downloads are cached until `nitro clean` removes `.build`. Git packages need Git installed. Local directories are read in place and are never copied into the consumer's source tree.

Package module names must be unique across the modules reachable by a project build. A module beside its importer takes precedence; otherwise, Nitro reports ambiguous module names when multiple dependency roots provide the same module.

## Build and incremental reuse

From the project directory, or a directory below it, run:

```console
nitro build
```

Nitro loads every root `.nitro` file under the configured source directory, resolves imports from local and package module roots, emits one LLVM module for the loaded project, compiles it to an object, and links an executable unless library mode is enabled.

The build state in `.build/nitro-build-state.json` records fingerprints of source files, dependency manifests, target settings, and toolchain inputs. When those inputs and generated artifacts still match, Nitro reuses the object and executable without rerunning the compiler or linker. If only link settings change, Nitro keeps the object and relinks. A changed source or compiler input rebuilds the project object. The current compiler emits one combined object per project build, so changing a required source rebuilds that object as a unit.

Pre-build and post-build scripts run on every `nitro build`, including a cached build. This lets hooks perform their own up-to-date checks and keeps generated-source changes visible to Nitro's fingerprints. Use `nitro clean` to remove outputs, package downloads, and incremental state.

Nitro selects a bundled profile based on the target triple. See profiles with:

```console
nitro toolchain list
nitro toolchain show windows-msvc
```

Choose a target in `options.target`, or override it for one build:

```console
nitro build --entry start --target x86_64-pc-windows-msvc --optimization 2
```

Use `--toolchain PROFILE` to select a particular profile, and `--cc PATH` to override its LLVM IR compiler.

### Custom toolchain profiles

Custom profiles are TOML files named `NAME.toml`. Nitro searches the project `toolchains/` directory, directories in `NITRO_TOOLCHAIN_DIR`, and the user's Nitro toolchain directory (`%APPDATA%/Nitro/toolchains` on Windows or `~/.config/nitro/toolchains` on Linux and macOS). A profile can also be selected by passing its path to `--toolchain`.

```toml
[toolchain]
name = "custom-linux"
targets = ["x86_64-unknown-linux-gnu"]
compiler = ["clang"]
linker = ["ld.lld"]
object_suffix = ".o"
executable_suffix = ""
compile_args = ["-x", "ir", "-c", "-target", "{target}", "-O{optimization}", "{input}", "-o", "{object}"]
link_args = ["-e", "{entry}", "-o", "{output}", "{object}"]
```

Compiler and linker candidates can each be one executable name/path or an ordered array. Target patterns may use `*`. Arguments are passed directly without shell expansion. Supported placeholders are `{target}`, `{optimization}`, `{input}`, `{object}`, `{output}`, `{entry}`, and `{architecture}`. The legacy `[toolchain].cc` setting can still override the compiler, and `[toolchain].link_args` can append link arguments.

## Clean generated files

Remove `.build`, including package downloads and incremental state:

```console
nitro clean
```

The command finds the nearest parent directory containing `nitro_build` and removes only that project's build directory.

## Run a project command

Define named commands in `[commands]`. Each array item is passed directly to the program:

```toml
[commands]
docs = ["mkdocs", "build"]
show-sources = ["python", "tools/list_sources.py"]
```

Run a command by name, with optional arguments forwarded after the configured arguments:

```console
nitro run docs
nitro run show-sources --verbose
```

Custom commands run with the project root as their working directory.
