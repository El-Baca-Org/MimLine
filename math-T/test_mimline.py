import unittest

from itertools import count, islice
from math_T import MimLine, Move


class MimLineTests(unittest.TestCase):
    def test_horizon_is_only_a_display_marker(self):
        line = MimLine("Elma", 2, 1, 3, 2)
        self.assertEqual(line.horizon_view(), [0, -3, -2, 1, 2, 0])
        self.assertEqual(line.centerArray, [-3, -2, 1, 2])
        self.assertEqual(line.dimensional_centerArray, [[0, 1, 2], [0, 1, 2], 1, [0, 1]])
        self.assertEqual(MimLine("A", 0, 0).centerArray, [1])

    def test_nature_direction_and_variant(self):
        rules = {
            ("+", "default"): lambda n, k: n[k],
            ("+", "*"): lambda n, k: 4,
            ("-", "default"): lambda n, k: n[k] / 2,
            ("^", "default"): lambda n, k: (k, n[k]),
        }
        a = MimLine("A", nature={2: 6, 3: 1}, rules=rules)
        b = MimLine("B", nature={2: 9}, rules=rules)
        self.assertEqual(a.step("+", 2), 6)
        self.assertEqual(b.step("+", 2), 9)
        self.assertEqual(a.step("+", 2, "*"), 4)
        self.assertEqual(a.step("+", 3), 1)
        self.assertEqual(a.step("-", 2), 3)
        self.assertEqual(a.step("^", 2), (2, 6))

    def test_no_implicit_step(self):
        line = MimLine("A")
        for order in (-1, 0, 1, 2.5):
            with self.assertRaises(ValueError):
                line.step("-", order)
        with self.assertRaises(KeyError):
            line.step("+", 2)

    def test_direct_and_sequential(self):
        line = MimLine("A", nature={2: 6, 3: 1, 4: 2}, rules={
            ("+", "default"): lambda n, k: n[k],
            ("+", "*"): lambda n, k: 4,
        })

        def advance(nature, k, previous):
            return previous * 2 + nature[k]

        self.assertEqual(line.step("+", 4), 2)
        self.assertEqual(line.sequential_step("+", 2, advance), 6)
        self.assertEqual(line.sequential_step("+", 4, advance), 28)
        self.assertEqual(line.sequential_step("+", 4, advance, "*"), 20)
        with self.assertRaises(ValueError):
            line.sequential_step("+", 1, advance)

    def test_mixed_route(self):
        class Nature:
            def __init__(self, reset):
                self.reset = reset

            def moves(self):
                for k in range(2, 8):
                    yield Move("+" if k < 6 else "-", k,
                               "direct" if k in (2, self.reset) else "sequential")
                yield Move("^", 3, "sequential")

            def direct(self, move):
                return move.order * 10

            def advance(self, move, previous):
                delta = -move.order if move.direction == "-" else move.order
                return previous.value + delta

        for reset, expected in [(4, [20, 23, 40, 45, 39, 32, 35]),
                                (5, [20, 23, 27, 50, 44, 37, 40])]:
            line = MimLine("A", nature=Nature(reset))
            results = list(line.mixed_steps())
            self.assertEqual([r.value for r in results], expected)
            self.assertEqual(results[-1].move, Move("^", 3, "sequential"))
            self.assertEqual(next(line.mixed_steps()), results[0])

    def test_unbounded_directions_and_variant(self):
        class Nature:
            def moves(self):
                for i in count():
                    yield Move(f"d{i}", 2, "direct", "*")

            def direct(self, move):
                return move.direction

        line = MimLine("A", nature=Nature(), rules={("d0", "*"): lambda n, k: 4})
        route = line.mixed_steps()
        self.assertEqual([r.value for r in islice(route, 3)], [4, "d1", "d2"])
        self.assertEqual(next(route).value, "d3")

    def test_invalid_mixed_moves(self):
        class Nature:
            def moves(self):
                yield self.first

        nature = Nature()
        for nature.first in (Move("+", 2, "sequential"), Move("-", 1, "direct"),
                             Move("^", 3, "unknown")):
            with self.assertRaises(ValueError):
                next(MimLine("A", nature=nature).mixed_steps())

    def test_feedback_before_next_choice(self):
        class Nature:
            def __init__(self, reading):
                self.reading = reading
                self.history = []

            def moves(self):
                yield Move("+", 2, "direct")
                if self.history[-1] >= 5:
                    yield Move("^", 3, "direct")
                else:
                    yield Move("+", 3, "sequential")

            def direct(self, move):
                return self.reading if move.order == 2 else 10

            def advance(self, move, previous):
                return previous.value + 1

            def evolve(self, outcome):
                self.history.append(outcome.value)

        for reading, target, result in [(5, Move("^", 3, "direct"), 10),
                                        (4, Move("+", 3, "sequential"), 5)]:
            nature = Nature(reading)
            route = MimLine("A", nature=nature).mixed_steps()
            next(route)
            self.assertEqual(nature.history, [reading])
            self.assertEqual(next(route), (target, result))
            self.assertEqual(nature.history, [reading, result])

    def test_roots_are_independent(self):
        class Nature:
            def moves(self):
                for direction, order in zip("++^++-", (2, 3, 5, 6, 7, 8)):
                    yield Move(direction, order, "direct")

            def direct(self, move):
                return move.direction

        line = MimLine("A", roots=("+", "-", "^"), nature=Nature())
        self.assertEqual("".join(r.value for r in line.mixed_steps()), "++^++-")
        line = MimLine("B", roots=("+", "^"), nature=Nature())
        self.assertEqual(line.centerArray, [1, 2])
        with self.assertRaises(ValueError):
            list(line.mixed_steps())
        with self.assertRaises(ValueError):
            line.step("-", 2)
        with self.assertRaises(ValueError):
            line.sequential_step("-", 2, None)
        for roots in ((), ("+", "+"), ("",)):
            with self.assertRaises(ValueError):
                MimLine("B", roots=roots)
