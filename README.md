# MimLine

[Türkçe](README.tr.md)

**Starting from an apple, which way takes us to its cells, and which way to its orchard?** MimLine explores how to model an entity’s internal structure, surroundings and changing rules of movement in Python.

![Three directions from One in a shared plane](docs/directions.svg)

[Quick start](#start) · [Move types](#moves) · [Experiment](#experiment) · [FAQ](#faq)

[Conceptual model (Turkish)](research/model.tr.md) · [Paper](research/paper.md) · [Source code](research/experiment.py) · [Results](research/results.csv)

**MimLine starts with the entity itself.** If we study an apple, `1` is that apple. We begin with its existence. The negative of One, `-1`, has no position on the line. In every direction, `2` names the first move from One.

```text
        -3 ← -2 ← 1 → +2 → +3
```

## Inside and outside an apple

Imagine touching the skin of an apple. Follow the minus direction into the tissue beneath the skin, or the plus direction to the branch holding it. A third direction can track the same apple over time.

```mermaid
flowchart LR
    A(("1 · Apple")) --> B["−2 · Flesh"] --> C["−3 · Cell"]
    A --> D["+2 · Branch"] --> E["+3 · Tree"] --> F["+4 · Orchard"]
    A --> G["^2 · Today"] --> H["^3 · One week later"]
```

Each direction answers a different question. What makes up the apple? What supports it? How does it change? The model author assigns those meanings. A robot could interpret the same labels as angles.

<a id="start"></a>

## Quick start

Use Python 3.8 or later. The examples use only the standard library.

```sh
git clone https://github.com/El-Baca-Org/MimLine.git
cd MimLine
```

Start Python in the repository root and query three targets.

```python
from mimline import MimLine

layers = {
    "-": {2: "Flesh", 3: "Cell"},
    "+": {2: "Branch", 3: "Tree", 4: "Orchard"},
    "^": {2: "Today", 3: "One week later"},
}
apple = MimLine("Apple", roots=layers, nature=layers, rules={
    (d, "default"): lambda data, n, key=d: data[key][n] for d in layers
})

print(apple.step("-", 3))  # Cell
print(apple.step("+", 4))  # Orchard
print(apple.step("^", 3))  # One week later
```

## Distance depends on the nature of One

The spacing in the diagram is typographical. In `+2`, the sign selects a direction and the numeral identifies the first move. The transition from nonexistence to existence supplies no unit of length. Two entities may have different distances for `+2`. Even for one entity we can choose different shifts in the same direction. For example, we may write `*2` for a four-unit jump in the positive direction. The star labels a variant of the move and carries no multiplication semantics.

The rule for `+3` can be independent of the length of the first move. MimLine therefore assumes no universal number line shared by all entities.

In the two-direction example, `-` can explore the apple’s essence and `+` its surrounding context. A third direction could use `^`, with `^2` as its first move. Adding a direction and varying a shift within one direction are separate choices.

Compare three readings of the same first move. Each dash represents one unit of length.

```text
A       1 ────── +2       6
B       1 ───────── +2    9
A (*)   1 ──── *2         4
```

## Root directions and dimension

Rays at 46°, 75° and 160° share the same two coordinates. Labels imply no opposites or reflections. The following route is valid on its own, without a mirrored route.

```python
from mimline import MimLine, Move

class Planar:
    angles = {"+": 46, "-": 75, "^": 160}

    def moves(self):
        for direction, order in zip("++^++-", (2, 3, 5, 6, 7, 8)):
            yield Move(direction, order, "direct")

    def direct(self, move):
        return self.angles[move.direction]

line = MimLine("A", roots=("+", "-", "^"), nature=Planar())
assert [r.value for r in line.mixed_steps()] == [46, 46, 160, 46, 46, 75]
```

Supplying `roots` restricts moves to those labels. Omit it for dynamically generated directions. The legacy `centerArray` projects only minus and plus. Use `mixed_steps()` for the full route.

**Where does a four-unit move at 46° land?** Place One at (0, 0) in the plane. These zeros are coordinate values, distinct from the MimLine horizon.

```python
from math import cos, radians, sin
from mimline import MimLine

def shift(angles, n):
    angle = radians(angles[n])
    return round(4 * cos(angle), 2), round(4 * sin(angle), 2)

plane = MimLine("P", roots=("+",), nature={2: 46}, rules={("+", "*"): shift})
assert plane.step("+", 2, "*") == (2.78, 2.88)
```

### Do three directions need three opposites?

The opening figure measures angles counterclockwise from positive x. The opposite of 46° is 226°, which is absent. Calling 75° minus does not make it the opposite of 46°.

| Choice | Effect on labels |
|---|---|
| Asymmetric itinerary | `+2 → +3 → ^5 → +6 → +7 → -8` stands alone |
| Swap | Exchange `+` and `-`, keeping `^` fixed |
| Three-cycle | `+ → - → ^ → +` returns after three applications |

The last two rows describe optional label transformations. Whether the angles admit the same symmetry is a separate question. Three labels cannot all be paired with distinct opposites because every pair consumes two labels.

## Zero is the horizon

Counting begins at `1`. Zero has no place among the steps. One stands above zero both horizontally and vertically. The same `0` marks the horizon toward which functions extend in every direction. This “boundary without a boundary” is never a position implied by the end of a finite drawing. Repeating the symbol at both edges creates no connection or cycle.

```text
0 ··· −4 ← −3 ← −2 ← 1 → +2 → +3 → +4 ··· 0
```

## Python example

Run from the repository root with Python 3.8+. The distances and the two-component shift for `^` are illustrative.

```python
from mimline import MimLine

rules = {
    ("+", "default"): lambda nature, k: nature[k],
    ("+", "*"): lambda nature, k: 4,
    ("-", "default"): lambda nature, k: nature[k] / 2,
    ("^", "default"): lambda nature, k: (0, nature[k]),
}
a = MimLine("A", nature={2: 6, 3: 1}, rules=rules)
b = MimLine("B", nature={2: 9}, rules=rules)

assert a.step("+", 2) == 6
assert b.step("+", 2) == 9
assert a.step("+", 2, "*") == 4
assert a.step("-", 2) == 3
assert a.step("^", 2) == (0, 6)
assert a.step("+", 3) == 1
assert a.centerArray == [-2, 1, 2]
assert a.horizon_view() == [0, -2, 1, 2, 0]
```

`step` passes the entity’s nature and the movement order to the selected function. It does not sum results. Missing rules raise `KeyError`. The mathematics of infinite-dimensional shifts remains open.

<a id="moves"></a>

## Direct and sequential moves

| Mode | What determines +4? |
|---|---|
| Direct | Entry 4 in the current nature of One |
| Sequential | The result of +3 and entry 4 |
| Mixed | The mode selected for this move |

```text
Direct       1 ───────────────────────→ +4 (2)
Sequential   1 → +2 (6) → +3 (7) → +4 (9)
```

**Adil atılım** is a proposed Turkish name for a direct move. All targets share the same starting point, One, even when distances vary. `step("+", 4)` evaluates `+4` without computing `+2` or `+3`.

**Ardışık atılım** means a sequential move. `sequential_step` starts from One with the first move in the chosen direction and variant. For each subsequent move, `advance` receives the entity’s nature, the order and the previous result. Addition is just one possible transformation.

```python
from mimline import MimLine

line = MimLine("A", nature={2: 6, 3: 1, 4: 2},
               rules={("+", "default"): lambda nature, k: nature[k]})

def advance(nature, k, previous):
    return previous + nature[k]

assert line.step("+", 4) == 2
assert line.sequential_step("+", 4, advance) == 9  # 6 → 7 → 9
```

## Mixed moves

The nature of One chooses the direction, target number and mode of each move. Here the seventh move targets `^3`. A direction change can preserve the previous result, and a move in the same direction can start again from One.

```text
Target    +2       +3          +4       +5          -6          -7          ^3
Mode      direct   sequential  direct   sequential  sequential  sequential  sequential
Result    20       23          40       45          39          32          35
```

In this example direct moves return ten times the target number. Sequential moves subtract the number for `-` and add it otherwise. Thus `+4` yields 40 directly and `^3` takes the previous 32 to 35.

**Which result feeds each calculation?** Arrows show dependencies. The program visits `+3` before `+4`, yet computes `+4` from One.

```mermaid
flowchart LR
    A(("1")) --> B["+2 · 20"] --> C["+3 · 23"]
    A --> D["+4 · 40"] --> E["+5 · 45"] --> F["−6 · 39"] --> G["−7 · 32"] --> H["^3 · 35"]
```

```python
from itertools import count, islice
from mimline import MimLine, Move

class Nature:
    def __init__(self, direct_at):
        self.direct_at = direct_at

    def moves(self):
        for k in range(2, 8):
            direction = "+" if k < 6 else "-"
            mode = "direct" if k in self.direct_at else "sequential"
            yield Move(direction, k, mode)
        yield Move("^", 3, "sequential")
        for i in count(1):
            yield Move(f"d{i}", 2, "direct")

    def direct(self, move):
        return 10 * move.order

    def advance(self, move, previous):
        delta = -move.order if move.direction == "-" else move.order
        return previous.value + delta

line = MimLine("A", nature=Nature({2, 4}))
route = line.mixed_steps()
first = list(islice(route, 7))
assert [r.value for r in first] == [20, 23, 40, 45, 39, 32, 35]
assert next(route).move.direction == "d1"
```

Each call to `mixed_steps()` starts a fresh route with a direct move. Direct moves use the registered direction and variant rule if available, otherwise `nature.direct(move)`. Sequential moves pass the previous target and value together to `nature.advance`.

The route advances on demand. After `^3` this example generates a new direction at every step. Use `islice` to read finite slices of unbounded routes.

## When a move changes the nature of One

Before yielding each outcome, `mixed_steps()` calls the optional `nature.evolve(outcome)` to update nature in place. The next decision in `moves()` reads the updated state. Here an initial reading of at least 5 selects a direct move to `^3`. A lower reading continues sequentially from `+2` to `+3`.

A direct move can retain the influence of a previous result through nature even though it does not take that result as an argument. New routes also start with the current nature. Create a fresh nature object for independent runs.

```mermaid
flowchart TD
    A["+2"] --> B{"First reading ≥ 5?"}
    B -->|6| C["Direct · ^3"]
    B -->|4| D["Sequential · +3"]
    C --> E["10"]
    D --> F["4 + 1 = 5"]
```

```python
from mimline import MimLine, Move

class Search:
    def __init__(self, reading):
        self.reading = reading
        self.redirect = False

    def moves(self):
        yield Move("+", 2, "direct")
        if self.redirect:
            yield Move("^", 3, "direct")
        else:
            yield Move("+", 3, "sequential")

    def direct(self, move):
        return self.reading if move.order == 2 else 10

    def advance(self, move, previous):
        return previous.value + 1

    def evolve(self, outcome):
        self.redirect = outcome.value >= 5

assert [r.value for r in MimLine("A", nature=Search(6)).mixed_steps()] == [6, 10]
assert [r.value for r in MimLine("B", nature=Search(4)).mixed_steps()] == [4, 5]
```

<a id="experiment"></a>

## Experiment · When should a searcher trust a cue?

Imagine a robot looking for a target in three corridors. Each corridor has probability 1/3, with uniform target depth within it. The robot checks `+` first. If it misses, a cue points to one of the remaining corridors.

```text
             +  ●────── 6
               /
         1 ──── −  ●────────── 10
               \
             ^  ●────────────── 14
```

### Suppose the target is one step down the ^ corridor

| Itinerary | Travel calculation | Cost |
|---|---|---:|
| Shorter corridor first | 6 out + 6 back + 10 out + 10 back + 1 forward | 33 |
| Correct cue, longer corridor first | 6 out + 6 back + 1 forward | 13 |

A correct decision saves 20 units for this target. If the target were on the shorter ray, checking the longer ray first would waste 28 units. That asymmetry explains why following a coin-flip cue can be expensive.

```python
from fractions import Fraction
from research.experiment import trial

p = Fraction(3, 4)
assert trial("short", p, ("^", 1), True) == (33, 17)
assert trial("follow", p, ("^", 1), True) == (13, 7)
```

The first number counts travel and the second counts inspected locations. Backtracking adds travel without repeating inspections.

### Weighted mean travel across all targets

| Cue accuracy | Short first | Follow cue | Account for reliability |
|---|---:|---:|---:|
| 25% | 20.17 | 25.50 | **17.50** |
| 50% | **20.17** | 21.50 | **20.17** |
| 75% | 20.17 | **17.50** | **17.50** |
| 100% | 20.17 | **13.50** | **13.50** |

In a three-ray search, following a 75% reliable cue reduced expected travel by 13.22% relative to scanning the shorter remaining ray first. At 50% reliability it increased travel by 6.61%. The decision changed the itinerary. Direct and mixed representations of the same itinerary had equal travel costs.

**How can a 25% accurate cue help?** With two choices left, reversing it points to the right ray 75% of the time. Between 5/12 and 7/12, choosing the shorter ray does at least as well as any alternative in this experiment. The thresholds depend on lengths and probabilities.

[Manuscript](research/paper.md) · [42 result rows](research/results.csv) · [Formula checks](math-T/test_search.py)

These commands recompute 2,520 cases across 30 targets, 2 cue outcomes, 7 accuracy levels and 6 policies, then run the tests.

```sh
python3 -B -m research.experiment
python3 -B -m unittest discover -s math-T
```

<a id="faq"></a>

## FAQ

**Why does the first move take the label 2?** One names the entity. Its first neighbor takes label 2. The label alone cannot tell you the distance.

**Does a direct move erase history?** No. If a previous result changed the nature of One, that change can influence later direct calculations.

**How do I stop an unbounded route?** Read ten results with `islice(line.mixed_steps(), 10)`. Avoid converting an unbounded generator into a list.

**What does the experiment establish?** It measures policy effects in a fixed setting. It establishes neither general superiority over other search methods nor a new number theory.

**Migration.** Both `centerArray` and `dimensional_centerArray` now omit endpoint zeros. Use `horizon_view()` for the earlier drawing. Arrays show only two directions. Zeros inside nested lists are Python indices. Call `display()` to print.

## License

This project is licensed under the T1 License. To obtain the license or for more information, please contact me directly. If I am not reachable, it should be considered that no license has been granted.
