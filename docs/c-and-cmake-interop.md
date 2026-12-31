# C and CMake interoperability

Nitro emits native object files, so a C or C++ program can link Nitro code as an ordinary object or static library. Use `expose` to give a Nitro declaration a stable external symbol name and `foreign` to declare a symbol supplied by C or another linker input.

## Export Nitro functions to C

Declare and expose a Nitro function:

```nitro
func i32 add_one(i32 value) {
    return value + 1;
}

expose add_one add_one;
```

Compile the source in library mode so entry blocks are ignored:

```console
nitro -c -l -o build/nitro_core.o src/nitro_core.nitro
```

Call the exposed function from C:

```c
extern int add_one(int value);

int main(void) {
    return add_one(41) != 42;
}
```

Link the Nitro object with the C object using the platform C compiler or linker:

```console
clang build/main.o build/nitro_core.o -o build/app
```

Nitro's primitive integer and floating-point types use the target ABI widths. Keep the C declaration compatible with the exposed Nitro function signature. `foreign` declarations are useful when Nitro calls into a C function:

```nitro
foreign puts func i32(u8*);
```

The C or platform runtime must provide the foreign symbol at link time.

## Build with CMake

The `nitro-python` package installs a CMake package configuration and provides `nitro cmake-dir` to locate it. Install Nitro with `pipx` and make the package directory available to CMake:

```console
pipx install nitro-python
$env:NITRO_CMAKE_DIR = (nitro cmake-dir)       # PowerShell
export NITRO_CMAKE_DIR="$(nitro cmake-dir)"   # POSIX shells
```

Use `find_package` with the reported directory and link the generated Nitro library into a normal C or C++ target:

```cmake
cmake_minimum_required(VERSION 3.20)
project(c_and_nitro C)

find_package(Nitro CONFIG REQUIRED PATHS "$ENV{NITRO_CMAKE_DIR}" NO_DEFAULT_PATH)

nitro_add_library(nitro_core
    SOURCES ${CMAKE_CURRENT_SOURCE_DIR}/src/nitro_core.nitro)

add_executable(app src/main.c)
target_link_libraries(app PRIVATE nitro_core)
```

`nitro_add_library` compiles the listed `.nitro` files to an object and wraps it in a CMake static library target. CMake then links it using the selected C compiler. Use `NITRO_TARGET_TRIPLE` when the CMake toolchain targets a different LLVM triple:

```cmake
nitro_add_library(nitro_core
    TARGET_TRIPLE "aarch64-unknown-linux-gnu"
    SOURCES ${CMAKE_CURRENT_SOURCE_DIR}/src/nitro_core.nitro)
```

For a standalone Nitro entry point, use `nitro_add_executable(app ENTRY main SOURCES src/main.nitro)`. CMake and the target SDK still provide the platform runtime, system libraries, and any required startup objects.
