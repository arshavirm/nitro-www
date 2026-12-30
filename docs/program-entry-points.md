# Program entry points

An entry point is a named, zero-argument function with no return value. It is declared with the `entry` keyword and a block:

```nitro
entry test {
    i32 x = 2 + 3 * 5;
}
```

The entry name is part of the source program. The compiler must receive the name of the entry to compile, so a source file can contain more than one entry point:

```nitro
entry first {
    i32 value = 1;
}

entry second {
    i32 value = 2;
}
```

Compile either `first` or `second` by passing the selected name to the compiler. If the requested name does not exist, compilation fails. If a program contains entries but no entry name is supplied, compilation also fails.

Entry points cannot be called by Nitro code. They are selected by the compiler and emitted as zero-argument, no-return functions for the target program environment. An entry point keeps its declared name in generated output: Nitro does not mangle it with the source-file or nested-module name, so other code can link to that name.
