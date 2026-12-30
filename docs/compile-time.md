# Compile-time programming

Nitro provides metas and macros for values and decisions that are resolved while compiling. Metas begin with `$` and produce compile-time values. Macros begin with `#` and control which code is compiled or report messages.

## Metas

### Type size

`$size(type)` returns the size of a type in bytes as a `usize`. The size follows the target selected for the compilation, including its pointer width and aggregate layout.

```nitro
const usize pointer_size = $size(void*);
const usize word_size = $size(u64);
```

### Current module

`$module` returns the current module path as a string. Nested module names are joined with periods:

```nitro
module math {
    const u8* module_name = $module; // "source.math" in source.nitro
}
```

### Target triple

`$target` returns the target triple used for compilation as a string. If no target is selected, it returns the compiler's native target triple.

```nitro
const u8* target_name = $target;
```

### Include a file as text

`$include("path")` reads a file and returns its contents as a Nitro string. The path is resolved relative to the source file containing the meta.

```nitro
const u8* embedded_text = $include("assets/message.txt");
```

The included content is data; Nitro does not parse it as source code.

### Environment values

`$env("name")` returns a configured compile-time value. Every key must be configured with an explicit Nitro type and a Nitro literal or constant expression. The value is available to both ordinary initializers and `#define` conditions.

The command line accepts one or more typed values:

```console
nitro --env build=i32:7 --env 'label=u8*:"release"' --entry start app.nitro
```

The Python API accepts the same configuration as a mapping from keys to `(type, value-source)` pairs, for example `{"build": ("i32", "7")}`. The value source is parsed as Nitro and must be a supported compile-time expression.

An unconfigured key, an invalid type, or a value that cannot be evaluated at compile time is an error.

## Conditional compilation

`#define condition { ... }` compiles the enclosed code only when the condition evaluates to `true`. Conditions must be compile-time boolean expressions. Metas can be compared with literals to select code for a target or module:

```nitro
#define $target == "x86_64-pc-windows-gnu" {
    foreign ExitProcess func void(u32);
}

#define $target != "x86_64-pc-windows-gnu" {
    #error "this program requires the Windows GNU target";
}
```

The alternate spelling `# define` has the same meaning. Both branches must be valid Nitro syntax, but only the selected branch participates in declaration registration and code generation. This means declarations and `#warn` or `#error` directives in an inactive branch have no effect.

## Compile-time messages

`#warn` writes a warning while compiling and continues:

```nitro
#warn "using the fallback implementation";
```

`#error` stops compilation and reports the supplied message:

```nitro
#error "unsupported target";
```

Both directives require a string literal. Warnings and errors in an unselected `#define` block are ignored.
