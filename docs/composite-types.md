# Structs, unions, and enums

Nitro supports user-defined `struct`, `union`, and `enum` types. A named definition introduces a type that can be used in variable declarations. A definition without a name creates an anonymous type for the declaration that follows it.

## Structs

A struct groups fields in declaration order. A field has a type and a name, and may provide a default value:

```nitro
struct Person {
    i32 id = 0;
    u8* name;
}
```

Create a value by naming the type and providing field values in declaration order. If the initializer omits trailing fields, Nitro uses each field's declared default. A field with no default is initialized to zero (or the zero value for its type). Access a field with dot notation:

```nitro
Person p = Person{1, "gabe"};
i32 id = p.id;
```

### Utility functions for structs

Structs are data-only aggregates. Nitro does not place methods or hidden
function pointers inside a struct, which keeps its layout compatible with C.
Define method-like operations as module functions whose first parameter is a
pointer to the struct:

```nitro
struct<T> Vector {
    T* data;
    u64 length;
    u64 capacity;
}

func<T> bool Vector_push(Vector<T>* vector, T value) {
    if ((*vector).length >= (*vector).capacity) {
        return false;
    }
    T* data = (*vector).data;
    data[(*vector).length] = value;
    (*vector).length = (*vector).length + 1;
    return true;
}
```

The explicit receiver pointer gives these functions a stable C-compatible ABI.
Libraries should group them with their type, for example
`std.collections.Vector_push` and `std.collections.Vector_pop`. A future method
syntax, if introduced, must lower to the same free-function form and must not
add fields, vtables, or receiver metadata to the aggregate.

An anonymous struct can be declared directly as a variable's type. Its initializer values also follow field declaration order. Field defaults are used when the variable has no explicit initializer:

```nitro
struct { i32 x; i32 y; } point = {2, 1};
struct { i32 x = 2; i32 y = 1; } default_point;
struct { i32 x = 2; i32 y; } partial = {7}; // y is zero
```

## Unions

A union declares multiple fields that share the same storage, following C union layout rules:

```nitro
union Value {
    i32 integer;
    f32 real;
    i16 z;
}
```

Union fields use dot notation. A union's storage is large enough and suitably aligned for its largest field. Its fields overlap, so writing one field changes the bytes observed through the others. Initialize a union with at most one value, which initializes its first field:

```nitro
Value v = {42};
i32 n = v.integer;
```

## Enums

Every enum declares an integer value type. Every member must have an explicit value; Nitro does not assign values automatically:

```nitro
enum i32 CODES {
    OK = 0;
    ERROR = -1;
    REQ = 2;
}

CODES code = CODES.OK;
```

## Nested and anonymous types

Structs and unions can contain nested type declarations. A nested type can then be used by its declared name inside the containing module:

```nitro
struct Packet {
    struct Header {
        u16 kind;
        u16 length;
    }

    Header header;
}

Packet packet = Packet{Header{1, 8}};
u16 kind = packet.header.kind;
```

An anonymous type has no reusable declared name. Put it directly in a variable declaration, as shown above. Anonymous structs and unions can also contain nested type declarations.

## Generic structs and unions

Structs and unions can declare type parameters immediately after the keyword. Use those parameters as field types. Supplying concrete types after the type name selects a variant:

```nitro
struct<A, B> myType {
    A value_a;
    union {
        B value_b;
        f32 time;
    }
}

myType<i32, u8> value = myType<i32, u8>{4, {2}};
```

The compiler creates the requested aggregate variant with the type parameters substituted into its fields. Different type argument lists are distinct variants. Anonymous nested structs and unions can use the containing template's parameters.

Generic unions use the same declaration and variant rules:

```nitro
union<A> Result {
    A value;
    i32 error;
}

Result<u8> result = Result<u8>{7};
```

A variable declared with a concrete aggregate variant can be exposed using the ordinary `expose external_name variable_name;` form. Generic functions must name their selected variant in the `expose` target; see [Functions](functions.md#generic-functions-and-variants).
