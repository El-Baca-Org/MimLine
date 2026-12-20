# MimLine

[Türkçe](README.tr.md)

[Conceptual model (Turkish)](research/model.tr.md) · [Paper](research/paper.md) · [Experiment](research/experiment.py) · [Results](research/results.csv)

In a three-ray search, following a 75% reliable cue reduced expected travel by 13.22% relative to scanning the shorter remaining ray first. At 50% reliability it increased travel by 6.61%. The decision changed the itinerary. Direct and mixed representations of the same itinerary had equal travel costs.

**MimLine starts with the entity itself.** If we study an apple, `1` is that apple. We begin with its existence. The negative of One, `-1`, has no position on the line. In every direction, `2` names the first move from One.

```text
        -3 ← -2 ← 1 → +2 → +3
```

## Distance depends on the nature of One

The spacing in the diagram is typographical. In `+2`, the sign selects a direction and the numeral identifies the first move. The transition from nonexistence to existence supplies no unit of length. Two entities may have different distances for `+2`. Even for one entity we can choose different shifts in the same direction. For example, we may write `*2` for a four-unit jump in the positive direction. The star labels a variant of the move and carries no multiplication semantics.

The rule for `+3` can be independent of the length of the first move. MimLine therefore assumes no universal number line shared by all entities.

In the two-direction example, `-` can explore the apple’s essence and `+` its surrounding context. A third direction could use `^`, with `^2` as its first move. Adding a direction and varying a shift within one direction are separate choices.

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

## Zero is the horizon

Counting begins at `1`. Zero has no place among the steps. One stands above zero both horizontally and vertically. The same `0` marks the horizon toward which functions extend in every direction. This “boundary without a boundary” is never a position implied by the end of a finite drawing. Repeating the symbol at both edges creates no connection or cycle.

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

## Direct and sequential moves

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

**Migration.** Both `centerArray` and `dimensional_centerArray` now omit endpoint zeros. Use `horizon_view()` for the earlier drawing. Arrays show only two directions. Zeros inside nested lists are Python indices. Call `display()` to print.

Reproduce the experiment and run tests from the repository root.

```sh
python3 -B -m research.experiment
python3 -B -m unittest discover -s math-T
```

## License

This project is licensed under the T1 License. To obtain the license or for more information, please contact me directly. If I am not reachable, it should be considered that no license has been granted.
