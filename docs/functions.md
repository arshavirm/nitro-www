# Functions

Functions are declared with `func`, a return type, a name, parameter declarations, and a block:

```nitro
func i32 add_two(i32 x) {
    return x + 2;
}
```

Parameters use the same type-before-name order as variables. A function with no parameters uses empty parentheses. Use `void` as the return type when the function does not return a value:

```nitro
func void update_status(bool ready) {
    // Work goes here.
    return;
}
```

Call a function by writing its name followed by arguments in parentheses:

```nitro
i32 result = add_two(5);
update_status(true);
```

`return` exits the current function. A non-void function returns a value compatible with its declared return type. A void function may use `return;` or reach the end of its body.

## Generic functions and variants

A generic function declares one or more type parameters immediately after `func`. Use each parameter as a type in the return type, parameters, and function body:

```nitro
func<A> A square(A value) {
    return value * value;
}
```

Request a specialization, called a variant, by writing the concrete types after the function name in angle brackets:

```nitro
i32 negative_square = square<i32>(-4);
u8 small_square = square<u8>(2);
f64 precise_square = square<f64>(3.141);
```

The compiler creates a variant for each distinct type argument list used by the program. Each type argument must be a type valid for the operations in the generic function body. Generic functions use ordinary Nitro call and return rules after their type parameters are substituted.

Use a selected variant when exposing a generic function to foreign code. The external name identifies the chosen specialization:

```nitro
expose square_int square<i32>;
```

An unselected generic template has no concrete external function type, so it cannot be exposed directly.

## Inline functions

Place `inline` immediately before `func` to ask the compiler to inline a function:

```nitro
inline func i32 add_two(i32 x) {
    return x + 2;
}
```

An inline function must not be recursive. This restriction applies to direct recursion and to a call cycle through other functions. `inline` applies only to function declarations; it cannot qualify a variable or a function type. It is a compiler optimization request, so it does not change how the function is called in Nitro source.

To export an inline function to another Nitro module, place `inline` directly before `func` after `export`:

```nitro
export inline func i32 add_two(i32 x) {
    return x + 2;
}
```

## Function types and function pointers

A function type consists of `func`, its return type, and a parenthesized list of parameter types. Put the variable name after the complete function type:

```nitro
func i32(i32, bool)
```

This type describes a function that accepts an `i32` and a `bool`, then returns an `i32`. A declaration uses the same form, followed by the pointer variable name and an optional initializer:

```nitro
func i32(i32) operation = add_two;
i32 result = operation(5);
```

Function names can be used directly as function-pointer values. The function signature must match the destination function type. You do not need to take the function's address with `&`:

```nitro
func i32 increment(i32 value) {
    return value + 1;
}

func i32 apply(func i32(i32) operation, i32 value) {
    return operation(value);
}

func i32(i32) callback = increment;
i32 first = callback(4);
i32 second = apply(increment, 8);
```

Function-pointer parameters can be called like ordinary functions. Function-pointer values can also be assigned to compatible variables. Their return and parameter types must match the declared function type.

## Exporting functions between Nitro modules

Functions are private to their module by default. Use `export` to make a function available through Nitro imports:

```nitro
export func i32 add_two(i32 x) {
    return x + 2;
}
```

The importing module can then use `import math.add_two;` and call `add_two(5)`.

## Interoperability

Use `expose` to give a Nitro function a stable external symbol name:

```nitro
func i32 add_two(i32 x) {
    return x + 2;
}

expose add_two add_two;
```

Use `foreign` to declare a function provided by foreign code:

```nitro
foreign add_two func i32(i32);
i32 result = add_two(5);
```

Foreign names and exposed names are linked exactly as written, without Nitro module-name mangling. See [Modules](modules.md#interoperability-with-foreign-code) for variable interop and linkage details.
