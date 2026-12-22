# Balancing equations with linear algebra

A chemical equation is balanced when every element has the same number of atoms on both sides.

## The method

1. Give each substance a letter for its coefficient: `a Fe + b O2 → c Fe2O3`.
2. Each element gives one equation. Atoms on the left minus atoms on the right must be zero:

```
Fe:  a        − 2c = 0
O:        2b  − 3c = 0
```

3. Put these equations in a matrix, with products counted as negative, and row-reduce it. Atom Lab uses **exact fractions** (`js/fractions.js`), so there is never a rounding error.
4. A correct equation leaves exactly one free variable. Set it to 1 and read off the others (here c = 1, a = 2 and b = 3/2), multiply by the least common multiple of the denominators and divide by the greatest common divisor. Multiplying by 2 gives a = 4, b = 3 and c = 2.

## When it fails

| Message | Meaning |
|---|---|
| An element is on only one side | A formula is wrong, or something is missing |
| No free variable | The formulas cannot be balanced as written |
| More than one free variable | Two or more independent reactions are mixed together, for example `H2 + O2 → H2O + H2O2` |
| Negative coefficients | The products and reactants cannot make this reaction in these proportions |

## Related code

`parseEquation`, `balance` and `atomCount` in `js/balance.js`, and `rref` in `js/fractions.js`.

Charges and states of matter such as (aq) are not supported. A leading number you type, such as the 3 in `3H2`, is ignored and recalculated.
