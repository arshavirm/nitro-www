# Operators

Operators combine values into expressions. Nitro supports arithmetic, comparison, logical, and bit-shift operators.

## Arithmetic operators

| Operator | Operation |
| --- | --- |
| `+` | Add the right operand to the left operand. |
| `-` | Subtract the right operand from the left operand. |
| `*` | Multiply the operands. |
| `/` | Divide the left operand by the right operand. |
| `%` | Produce the remainder after division. |

Integer division truncates toward zero. Signed integer division and remainder use signed arithmetic; unsigned types use unsigned arithmetic. Floating-point division and remainder use floating-point arithmetic.

## Arithmetic directives

Nitro lets a module define arithmetic for custom base types with directives. A directive is declared at module scope and has this form:

```nitro
@add LeftType left RightType right ResultType result {
    result = /* expression using left and right */;
}
```

The directive body runs as a function with read/write local values named `left`, `right`, and `result`. Assign the final value to `result` on every path; its declared type becomes the type of the whole operator expression. Operand and result types must be base types: pointers and arrays are not allowed. Built-in primitive behavior cannot be replaced, so at least one operand type must be a custom type. A primitive type may be the other operand or the result type.

The five supported directives correspond to the arithmetic operators:

| Directive | Operator |
| --- | --- |
| `@add` | `+` |
| `@sub` | `-` |
| `@mul` | `*` |
| `@div` | `/` |
| `@mod` | `%` |

For example, a `Vec2` addition directive makes ordinary `+` expressions work with that type:

```nitro
struct Vec2 {
    f32 x;
    f32 y;
}

@add Vec2 left Vec2 right Vec2 result {
    result = Vec2{left.x + right.x, left.y + right.y};
}

Vec2 a = Vec2{1.0, 2.0};
Vec2 b = Vec2{3.0, 4.0};
Vec2 c = a + b;
```

The compiler selects a directive by operator and the types of both operands. A numeric literal can use a primitive operand type from a matching directive; if multiple directives could accept that literal, cast it to the intended type. If no matching directive exists, the operator follows its built-in rules.

## Comparison operators

| Operator | Meaning |
| --- | --- |
| `==` | Equal to |
| `!=` | Not equal to |
| `<` | Less than |
| `<=` | Less than or equal to |
| `>` | Greater than |
| `>=` | Greater than or equal to |

Comparisons accept compatible integer or floating-point operands and produce a `bool`. Integer operands must have matching signedness and bit width. Floating-point operands may be `f32` or `f64`; when mixed, the operation uses `f64`. Pointer values support equality and inequality comparisons when their pointer types match; `null` can be compared with a pointer. Ordered pointer comparisons are not supported.

## Logical operators

Logical operators work on `bool` values and produce a `bool`:

| Operator | Meaning |
| --- | --- |
| `!` | Logical NOT |
| `&&` | Logical AND |
| `||` | Logical OR |
| `^^` | Logical XOR |

`&&` and `||` short-circuit: the right operand is evaluated only when needed to determine the result. `^^` evaluates both operands.

## Bit-shift operators

| Operator | Meaning |
| --- | --- |
| `<<` | Shift the left integer operand left. |
| `>>` | Shift the left integer operand right. |

Both operands must be integers with matching width and signedness. A right shift of a signed value preserves its sign; a right shift of an unsigned value fills with zero bits. The shift count must be less than the width of the left operand.

## Precedence and associativity

From highest to lowest precedence:

1. Parentheses, unary `+`, unary `-`, logical `!`, address-of `&`, and dereference `*`.
2. Multiplication, division, and remainder: `*`, `/`, `%`.
3. Addition and subtraction: `+`, `-`.
4. Bit shifts: `<<`, `>>`.
5. Relational comparisons: `<`, `<=`, `>`, `>=`.
6. Equality comparisons: `==`, `!=`.
7. Logical AND: `&&`.
8. Logical XOR: `^^`.
9. Logical OR: `||`.

Binary operators at the same precedence level group from left to right. Unary operators group from right to left. Parentheses override the normal order:

```nitro
2 + 3 * 5       // 17
(2 + 3) * 5     // 25
8 >> 1 + 1      // 2: shift by (1 + 1)
1 < 2 && 3 != 4 // true
```

## Reinterpret casts

A cast has the form `(type)expression`. It reads the source bits using the destination type; it does not numerically convert the value. Source and destination must have the same size. For example, `i32` and `f32` are both four bytes:

```nitro
i32 i = 18;
f32 f = (f32)i;
```

Integer literals have no fixed width before they are cast. When an integer literal is cast to an integer type, the compiler creates the value at the destination width. Values wrap modulo `2^N`, where `N` is the destination bit width, so a negative literal cast to an unsigned type uses its two's-complement bit pattern:

```nitro
const u32 std_out = (u32)-11; // same 32 bits as 4294967285
```

This rule applies to integer literals and unary `+` or `-` applied directly to an integer literal. Casts of variables and other expressions continue to reinterpret bits and require equal-sized types.

Pointer casts reinterpret the pointer value and require pointer types of the same size. Array casts reinterpret the stored array bytes and require source and destination arrays to have the same total size. A cast does not add a string terminator or change the underlying storage.
