import sys
import unittest
from fractions import Fraction as F
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from research.experiment import evaluate, trial


class SearchTests(unittest.TestCase):
    def test_exact_costs(self):
        for i in range(13):
            p = F(i, 12)
            extra = {"short": F(10, 3), "long": F(14, 3),
                     "direct": F(10, 3), "follow": 8 * (1 - p), "invert": 8 * p}
            extra["bayes"] = min(extra.values())
            for policy, wasted in extra.items():
                with self.subTest(policy=policy, p=p):
                    self.assertEqual(evaluate(policy, p),
                                     (F(27, 2) + 2 * wasted, F(19, 2) + wasted))

    def test_return_cost_and_stop(self):
        self.assertEqual(trial("short", F(1, 2), ("+", 6), True), (6, 6))
        self.assertEqual(trial("short", F(1, 2), ("^", 1), True), (33, 17))
