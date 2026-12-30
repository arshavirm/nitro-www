# Modules

Every Nitro source file defines a module. The file's name, without the `.nitro` extension, is the module's name. A module groups its declarations and controls which symbols other modules can use.

## Source file names

A source file's module name must begin with an ASCII letter or underscore. The remaining characters may be ASCII letters, digits, or underscores. A file whose base name does not follow this rule is rejected by the compiler.

For example, `graphics_2.nitro` defines the module `graphics_2`. Names such as `2graphics.nitro` and `graphics-ui.nitro` are invalid module names.

## Private and exported symbols

Symbols declared in a module are private by default. A private symbol can be used within its declaring module but is unavailable to other modules. Put `export` before a declaration to make that symbol available to importing modules:

```nitro
// test1.nitro
f32 pi_private = 3.14;
export f32 pi_public = 3.14;
```

Here, `pi_private` is module-private and `pi_public` is exported. Export controls access between Nitro modules; it does not change the type or value of a declaration.

## Importing symbols

Use `import` to make exported symbols from another module available:

```nitro
import test1;
import test1.pi_public;
```

An import may name a whole module or a member of that module. A module may use only symbols that their declaring module exports. Importing a private member is an error.

When an import names a source-file module, the compiler looks for a sibling source file with the same name and the `.nitro` extension. It loads and compiles imported source modules as part of the same output. A whole-module import provides qualified access through the module name; a member import provides the exported member under its own name:

```nitro
import test1;
import test1.pi_public;

f32 first = test1.pi_public;
f32 second = pi_public;
```

Imports can refer to a module that imports other modules. The compiler follows those imports and includes the source-module dependencies in the output.

## Nested modules

A source file may declare modules inside other modules with the `module` keyword. Members are accessed with a dot between each module or member name:

```nitro
module Mylib {
    i32 x = 2;

    module A {
        i32 y = 5;
    }
}

i32 value = Mylib.x + Mylib.A.y;
```

Nested modules follow the same privacy rule: their members are private unless exported. A member path identifies the module that owns the final symbol.

## Linkage and symbol names

Nitro may mangle module and member names in generated symbols so declarations with the same member name remain distinct. Mangled names are an implementation detail for Nitro modules. Entry points are an exception: the compiler emits an entry point under its declared name, without module-name mangling, so it can be selected and linked by the surrounding program.

## Interoperability with foreign code

`export` and `import` control access between Nitro modules. Use `expose` and `foreign` to connect Nitro symbols to symbols provided by another language or by the surrounding program.

`expose` publishes a Nitro variable or function under a stable external name. The first name is the external symbol name; the second names the Nitro declaration:

```nitro
i32 x_val = 7;
expose x x_val;
```

Other code can refer to the symbol as `x`. The exposed name is kept exactly as written and is not changed by Nitro name mangling. External names must be unique in the compiled output.

`foreign` declares a variable supplied by foreign code. The declaration gives the foreign symbol name followed by its Nitro type:

```nitro
foreign x i32;
foreign device_value f32:4;
```

The second declaration requests alignment of 4 bytes. Type qualifiers, pointer levels, and array types may also be specified. Foreign variables have external linkage and are not initialized by Nitro; the surrounding program must provide their storage.

Foreign functions use a function type after the foreign name:

```nitro
foreign add_two func i32(i32);
```

This declares an external function named `add_two` that accepts one `i32` and returns `i32`. See [Functions](functions.md) for function declarations and function type syntax.
