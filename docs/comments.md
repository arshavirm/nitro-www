# Comments

Comments explain source code and are ignored by the compiler. Nitro supports two comment forms.

## Single-line comments

Write `//` to start a comment. The comment continues to the end of the line:

```nitro
i32 answer = 42; // the compiler ignores this text
```

## Multiline comments

Write `/*` to start a comment and `*/` to end it. A multiline comment can span lines:

```nitro
/* This note can cover
   more than one line. */
i32 answer = 42;
```

Multiline comments do not nest. A multiline comment must have a closing `*/` before the end of the source file.
