# Year 4 Maths Practice

A small local website of practice questions covering the England Year 4 National Curriculum maths topics. No install, no server, no accounts.

## Run it

- **Easiest:** double-click `index.html` (works from the file system).
- **Or** serve it (better for tablets on your home wifi):
  ```
  cd maths-y4
  python3 -m http.server 8000
  ```
  then open http://localhost:8000, or `http://<your-computer's-IP>:8000` on another device on the same network.

Progress is saved in that browser on that device (localStorage). A different browser or device starts fresh.

## What's in it

8 topics, 49 skills, endless generated questions with typed answers and a worked explanation after each one.

| Topic | Skills |
|---|---|
| Place value | digit value, partitioning, ±10/100/1000, rounding, ordering, Roman numerals, negatives, counting in 6/7/9/25/1000 |
| Addition & subtraction | column add/subtract, missing numbers, estimating, word problems |
| Multiplication & division | tables to 12×12, division facts, ×÷10/100, written multiplication, short division and remainders, three-number products, factors, word problems |
| Fractions | fractions of shapes, equivalents, add/subtract (same denominator), fractions of amounts, comparing |
| Decimals | tenths/hundredths, fraction–decimal equivalents, place value, rounding, comparing, ÷10/100 |
| Measurement | money, analogue clocks, 12/24-hour time, units of time, time problems, unit conversion, perimeter, area |
| Geometry | polygons, triangles, quadrilaterals, angles, symmetry, coordinates and translation |
| Statistics | tables, bar charts, pictograms, line graphs |

## How it behaves

- **Practice modes:** a topic (10 questions), a single skill, mixed, or **Weak spots** (skills with recent accuracy under 75%).
- **Adaptive levels (1–3) per skill:** up after 4 right in a row, down after 2 wrong in the last 3. Parents can also set a level by hand in the **Parent view**, which also shows accuracy per skill and recent sessions.
- **Answer formats:** numbers (units, £ and commas are optional), fractions (`3/8`, equivalent fractions accepted), times (`4:35`, `7:40pm`, `15:30`), coordinates (`3,4`) and shape names.

## Tests

```
node tests/generators.test.js
```

Generates 400 questions for every skill at every level and checks each is well formed, that its stored answer passes the checker, and (for the core arithmetic skills) that the answer matches an independent calculation from the question text.

## Files

- `js/core.js`: random helpers, number formatting, answer checking
- `js/visuals.js`: SVG/HTML for clocks, shapes, grids, charts
- `js/skills-number.js`, `js/skills-other.js`: the question generators, one function per skill
- `js/app.js`: screens, sessions, levels, saved progress
- To add a skill: write a `gen(level)` function returning `Q(prompt, answer, {kind, explain, ...})` and list it in its topic.
