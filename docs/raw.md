# Inline assembly

The `raw` statement embeds LLVM inline assembly in Nitro. It is intended for short, target-specific instructions that need to exchange values with Nitro code:

```nitro
raw {
    "instruction template" : "constraint" expression;
}
```

Each entry supplies one template string, one LLVM constraint, and (except for a clobber) the Nitro value associated with that constraint. A block combines its entries into one inline-assembly call. Template strings are joined with newlines, and the assembly runs at that point in the program.

## Inputs and outputs

An output constraint starts with `=`. Its expression must be a writable Nitro variable, field, or dereferenced pointer. LLVM produces the output and Nitro stores it back to that expression. An input constraint has no output prefix and reads its expression as an input. To use an output's starting value, add an input constraint tied to that output by its operand number:

```nitro
i64 value = 5;
raw {
    "incq $0" : "=r" value;
    "" : "0" value;
}
```

LLVM does not use GCC's `+r` read/write shorthand. The output and tied input are separate operands; the input's numeric constraint ties it to the output register. The assembly template can refer to the output as `$0`.

LLVM numbers operands in constraint order. Output constraints come first, then input constraints, then clobbers. Use `$0`, `$1`, and so on to refer to operands in the template. LLVM also supports target-specific modifiers such as `${0:q}`. Use `$$` for a literal dollar sign.

Entries must be grouped in that same order: outputs first, inputs next, and clobbers last. The expression for a clobber is omitted:

```nitro
raw {
    "" : "~{memory}";
}
```

Clobbers tell LLVM which machine state the assembly changes without producing a Nitro value. A memory clobber means the assembly may read or write memory not named by an operand.

## Assembly dialect and constraints

The template uses LLVM's inline-assembly template syntax. On x86, the default assembly dialect is AT&T: source and destination operands are written in that order, register names use `%`, and immediate values use `$`. LLVM template placeholders are still written with `$` syntax, for example `$0` or `${0:q}`. GCC/Clang extended-assembly placeholder forms such as `%0` and `%q0` are not used.

On x86, Nitro uses LLVM's default AT&T dialect. `raw` does not currently provide syntax to request Intel dialect, stack-alignment handling, or unwind behavior. Inline assembly that needs those settings cannot yet declare them through `raw`.

Constraint strings use LLVM's inline-assembly constraint syntax. Common forms include `"r"` for a register input, `"m"` for a memory input, `"=r"` for a register output, and a numeric constraint such as `"0"` to tie an input to output zero. Constraints and available register classes depend on the target architecture and LLVM backend. Clobbers use explicit names such as `"~{memory}"` or a target register such as `"~{rax}"`.

The compiler passes the template and constraints to LLVM. Nitro's parser does not try to recognize target assembly instructions or verify that a constraint is valid for every target. LLVM may report invalid constraints or assembly when it lowers the program for the selected target. The assembly must honor its declared constraints and clobbers; LLVM cannot infer effects by reading the template text.

Inline assembly is marked as having side effects so the optimizer does not remove it as an unused computation. It remains target-specific and can make a program invalid or unsafe if its instructions, operand types, or declared effects do not match the target.
