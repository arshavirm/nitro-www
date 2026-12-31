# Primitive types and values

This guide introduces Nitro's built-in value forms and types, then shows how to use them in variable declarations. It finishes with arrays, pointers, and alignment annotations.

## 1. Recognize the value forms

Nitro values can be written in these forms:

- **Integer (`int`):** A whole-number value.
- **Float (`float`):** A floating-point value.
- **Boolean (`bool`):** One of the keywords `true` or `false`.
- **Binary:** An integer written in base 2.
- **Octal:** An integer written in base 8.
- **Hexadecimal:** An integer written in base 16.
- **Character:** A single-byte character value.
- **String:** An array of characters. Nitro does not append a terminating null byte to a string.

Binary, octal, and hexadecimal describe how an integer value is written; they are not separate primitive types.

## 2. Choose a primitive type

Nitro provides the following primitive types:

| Type | Size | Description |
| --- | ---: | --- |
| `i8` | 1 byte | Signed integer |
| `u8` | 1 byte | Unsigned integer |
| `i16` | 2 bytes | Signed integer |
| `u16` | 2 bytes | Unsigned integer |
| `i32` | 4 bytes | Signed integer |
| `u32` | 4 bytes | Unsigned integer |
| `i64` | 8 bytes | Signed integer |
| `u64` | 8 bytes | Unsigned integer |
| `i128` | 16 bytes | Signed integer |
| `u128` | 16 bytes | Unsigned integer |
| `f32` | 4 bytes (32 bits) | 32-bit floating-point value |
| `f64` | 8 bytes (64 bits) | 64-bit floating-point value |
| `bool` | 1 byte in storage | Boolean value: `true` or `false` |
| `void` | ? | No value. When used as a function's return type, it means the function returns no value. |
| `isize` | Pointer-sized | Signed integer with the same size as a pointer on the target system |
| `usize` | Pointer-sized | Unsigned integer with the same size as a pointer on the target system |

The integer types are signed or unsigned integers of the width shown. The size of `isize` and `usize` depends on the target system.

## 3. Declare and initialize a variable

Write the type first, then the variable name, and finish the declaration with a semicolon:

```nitro
type name;
```

To initialize the variable, add `=` and a value before the semicolon. Pointer and array markers are written as part of the type:

```nitro
const f32 pi = 3.14;
u8* text1 = "hello world";
u8[] text2 = "this also works";
i32[5] numbers = {1, 2, 3, 4, 5};
void* ref = &pi;
```

An integer literal takes the declared integer type when its value fits that type. Signed integer values must fit from `-2^(bits - 1)` through `2^(bits - 1) - 1`; unsigned values must fit from `0` through `2^bits - 1`. A value already stored in an integer variable can be used where the signedness and bit width match. Integer literals in an expression take the matching type from the destination or another typed operand:

```nitro
i32 x = (2 + 3) * 5;
i32 y = x - 1;
```

Boolean variables accept `true`, `false`, or another `bool` value. Floating-point literals and variables use `f32` or `f64`; values can be converted between those two float types. Integer and floating-point types cannot initialize one another.

## 4. Add qualifiers when needed

Variable qualifiers appear before the type. The optional order is `[volatile/once] [const] type name`; either bracketed qualifier may be omitted. `volatile` and `once` cannot be used together:

```nitro
const f32 pi = 3.14;
volatile u32 device_status;
once i32 cached_count;
volatile const u8 fixed_status;
once const i32 fixed_value = 7;
```

`const` makes a variable read-only after initialization. A const variable therefore needs an initializer.

`volatile` tells the compiler that a variable may change outside the current code, so each read and write must access its storage. This is useful for memory-mapped device registers and other externally updated values.

`once` tells the compiler to assume that a variable's value does not change. The compiler may reuse a previously read value and optimize accordingly. Do not modify a `once` variable, including through an alias, while code relies on that value. `once` does not make a variable read-only; `const` does that.

## 5. Declare arrays

An array type places square brackets after its element type. A number in the brackets gives the number of elements:

```nitro
i32[5] numbers = {1, 2, 3, 4, 5};
```

The initializer lists the array elements inside braces. Empty brackets can be used for an array initialized from a string:

```nitro
u8[] text = "hello";
```

Strings are arrays of characters and do not include a terminating null byte. Array size inference and other array initialization rules are not specified here.

### Byte escapes in strings

Strings support byte escapes for inserting an exact byte value. The escape begins with `\0` followed by a base or integer marker:

| Escape | Meaning | Example |
| --- | --- | --- |
| `\0x` | Hexadecimal byte | `"\0xff"` |
| `\0o` | Octal byte | `"\0o377"` |
| `\0b` | Binary byte | `"\0b11111111"` |
| `\0i` | Signed decimal byte | `"\0i-1"` |
| `\0u` | Unsigned decimal byte | `"\0u255"` |

Hexadecimal, octal, binary, and unsigned decimal values must be from 0 through 255. Signed decimal values must be from -128 through 127 and are stored as their 8-bit two's-complement representation. A value outside its range is an error. These escapes insert one byte, so they can represent arbitrary byte values that are not printable characters.

### Joining string literals

Use a backslash between string literals to combine them at compile time. Both sides of each backslash must be string literals:

```nitro
u8[] message = "hello, " \ "World!" \ "\n\0";
```

The resulting string is `hello, World!`, followed by a newline byte and a zero byte. No terminator is added automatically.

## 6. Declare pointers and use addresses

A pointer type uses `*` immediately after its pointed-to type. Keep the `*` attached to the type, before the variable name:

```nitro
u8* text;
void* ref = &pi;
```

Multiple `*` markers represent multiple pointer levels. For example, `u8**` is a pointer to a pointer to `u8`. The unary `&` operator obtains the address of a variable. Unary `*` reads the value at a pointer's address and can also appear on the left side of an assignment to update that value:

```nitro
i32 value = 18;
i32* pointer = &value;
i32 copy = *pointer;
*pointer = 24;
```

`*pointer` loads the pointed-to value. In an assignment such as `*pointer = 24`, it stores through the pointer into the pointed-to value. The pointer must refer to valid, correctly aligned storage for the pointed-to type. Address-of and dereference can be combined in expressions, subject to the same validity requirement.

### Index arrays and pointers

Use postfix indexing with an array or pointer and an integer index:

```nitro
i32[2] values = {10, 20};
i32 first = values[0];
values[1] = first + 5;

i32* pointer = &(values[0]);
pointer[1] = 30;
```

`base[index]` selects the element at that offset. An indexed expression is an
lvalue, so it can be read, assigned to, or passed to address-of. Indexing lowers
to a raw pointer offset and does not add a bounds check; code that needs checked
access must provide that policy at the library or application level.

For a pointer to a struct, place the member name after the dereferenced pointer. Nitro treats `*pointer.field` as `(*pointer).field`, for both reads and writes:

```nitro
struct Counter {
    i32 value;
}

Counter counter = Counter{3};
Counter* pointer = &counter;
i32 previous = *pointer.value;
*pointer.value = previous + 1;
```

Nitro currently uses pointers for indirection and does not define a separate reference type.

## 7. Request memory alignment

An alignment annotation follows the type and uses a colon and an integer before the variable name:

```nitro
i16: 4 aligned_i16 = 17;
```

Alignment depends on the CPU architecture. An alignment value must be a power of two and less than `1 << 29`. For example, `1`, `2`, `4`, and `8` satisfy that numeric rule, while `5` does not:

```nitro
i16: 5 aligned_i16 = 17; // invalid alignment
```

Whether a particular alignment is supported can depend on the target architecture.
