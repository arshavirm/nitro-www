# Conditional branching

Nitro uses `if` and `else` to choose which statements to execute. A condition must produce a `bool` value, and each branch is written as a block enclosed in braces.

```nitro
i32 x = 2;

if x == 0 {
    // Runs when x is zero.
} else if x == 1 {
    // Runs when x is one.
} else {
    // Runs for every other value.
}
```

The condition appears directly after `if`; parentheses are optional and are not part of the required syntax. The condition may be any expression that evaluates to `bool`, including comparisons and logical expressions:

```nitro
if x > 0 && x < 10 {
    i32 range_value = x;
}
```

An `else if` is another conditional branch. Nitro checks branches in order and executes only the body of the first branch whose condition is true. The final `else` is optional and runs when all preceding conditions are false. Without a final `else`, no branch runs when every condition is false.

Each branch has its own block. Declarations inside a branch are local to that block and are not available after it. Branches may be nested inside other conditional blocks.

## Nested scopes

Braces can also create a block on their own. A standalone block runs its statements in order and creates a new scope:

```nitro
entry example {
    i32 value = 1;

    {
        i32 value = 2;
        i32 doubled = value * 2;
    }

    i32 result = value;
}
```

The inner `value` shadows the outer one only inside the nested block. When the block ends, its declarations leave scope, and the outer `value` is visible again. Blocks may be nested to any depth. A name may be declared only once in the same scope, but an inner scope may declare a name that already exists in an outer scope.

## Conditional loops

Use `while` to repeat a block while its condition is `true`. Like an `if` condition, the condition is written directly after the keyword and must produce a `bool`:

```nitro
while true {
    break;
}
```

Nitro checks the condition before each iteration. If it is false before the first iteration, the block does not run.

## Unconditional loops

Use `loop` to repeat a block without checking a condition:

```nitro
loop {
    break;
}
```

An unconditional loop continues until it reaches a `break` statement.

## Counted loops

Use `for` when a loop needs an initializer, a condition, and an iteration expression. Separate the initializer, condition, and iteration expression with semicolons. A final semicolon ends the header; the statement after it is the loop body:

```nitro
for i32 index = 0; index < 5; index += 1; {
    i32 value = index;
}
```

The initializer runs once before the first condition check. Nitro checks the condition before each iteration. When it is true, Nitro runs the body, then the iteration expression, and checks the condition again. The initializer's variable is scoped to the loop.

The loop body is one statement. A braced block is useful when the body needs multiple statements; a single assignment or function call can be used directly:

```nitro
for i32 index = 0; index < 5; index += 1; process(index);
```

`continue;` proceeds to the iteration expression and then checks the condition again. `break;` exits the loop immediately.

## Leaving or continuing a loop

`break;` exits the nearest enclosing `while` or `loop`. Execution continues with the first statement after that loop. `continue;` skips the rest of the current iteration and begins the next one. In a `while` loop, the condition is checked again before the next iteration.

```nitro
while true {
    if false {
        continue;
    }

    break;
}
```

Both statements require a semicolon and must appear inside a loop. When loops are nested, `break` and `continue` affect only the innermost loop.

## Matching a value

Use `match` to select a block by comparing one value with ordered `case` values. Each case value must have the same type as the matched value; an untyped literal takes that type. Nitro evaluates the matched expression once, then checks cases in source order and runs the first matching block:

```nitro
i32 value = get_value();

match value {
    case 1 {
        value = 10;
    }
    case 2 {
        value = 20;
    }
} else {
    value = 0;
}
```

The `else` block is optional. It runs when no case matches. One or more `else if` branches can be used instead; these conditions are checked only after all cases fail, and they must evaluate to `bool`:

```nitro
match value {
    case 1 {
        value = 10;
    }
} else if value < 0 {
    value = -1;
} else if value > 100 {
    value = 100;
} else {
    value = 0;
}
```

Each case and fallback block has its own scope. Nitro does not fall through from one case block into the next. `break` is not used to leave a `match`; it continues to refer to the nearest enclosing loop.
