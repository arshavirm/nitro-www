(() => {
    if (!window.hljs) return;

    hljs.registerLanguage("nitro", (hljs) => ({
        name: "Nitro",
        aliases: ["nit"],
        keywords: {
            keyword: "entry if else while loop for break continue match case func inline return struct union enum module import export expose foreign const volatile once",
            literal: "true false null",
            type: "i8 u8 i16 u16 i32 u32 i64 u64 i128 u128 f32 f64 bool void isize usize",
        },
        contains: [
            {
                className: "meta",
                begin: "@(add|sub|mul|div|mod)\\b",
            },
            hljs.COMMENT("//", "$"),
            hljs.COMMENT("/\\*", "\\*/"),
            hljs.QUOTE_STRING_MODE,
            {
                className: "string",
                begin: "'",
                end: "'",
                illegal: "\\n",
                contains: [hljs.BACKSLASH_ESCAPE],
            },
            {
                className: "number",
                relevance: 0,
                begin: "\\b(?:0[bB][01]+|0[oO][0-7]+|0[xX][0-9a-fA-F]+|[0-9]+(?:\\.[0-9]+)?)\\b",
            },
            {
                className: "operator",
                relevance: 0,
                begin: "\\+=|-=|\\*=|/=|==|!=|<=|>=|<<|>>|&&|\\|\\||\\^\\^|[+*/%=&|~^!<>-]",
            },
        ],
    }));
})();
