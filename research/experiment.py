"""Exact enumeration. Run with python3 -m research.experiment."""
import csv
from fractions import Fraction as F
from pathlib import Path

from mimline import MimLine, Move

LENGTH = {"+": 6, "-": 10, "^": 14}
POLICIES = ("short", "long", "follow", "invert", "bayes", "direct")


class Search:
    def __init__(self, policy, accuracy):
        self.policy = policy
        self.accuracy = accuracy
        self.signal = None
        self.ready = False

    def moves(self):
        yield from self.scan("+")
        first = "-"
        if self.policy == "long":
            first = "^"
        elif self.policy == "follow":
            first = self.signal
        elif self.policy == "invert":
            first = "-" if self.signal == "^" else "^"
        elif self.policy == "bayes":
            p_short = self.accuracy if self.signal == "-" else 1 - self.accuracy
            if p_short * LENGTH["^"] < (1 - p_short) * LENGTH["-"]:
                first = "^"
        yield from self.scan(first)
        yield from self.scan("^" if first == "-" else "-")

    def scan(self, ray):
        for depth in range(1, LENGTH[ray] + 1):
            mode = "direct" if depth == 1 or self.policy == "direct" else "sequential"
            yield Move(ray, depth + 1, mode)

    def direct(self, move):
        return move.order - 1

    def advance(self, move, previous):
        return previous.value + 1

    def evolve(self, outcome):
        self.ready = outcome.move.direction == "+" and outcome.value == LENGTH["+"]


def trial(policy, accuracy, target, correct):
    state = Search(policy, accuracy)
    line = MimLine("search", nature=state, roots=LENGTH)
    cost = depth = 0
    ray = None
    for i, outcome in enumerate(line.mixed_steps(), 1):
        new_ray = outcome.move.direction
        new_depth = outcome.value
        cost += abs(new_depth - depth) if ray == new_ray else depth + new_depth
        ray, depth = new_ray, new_depth
        if (ray, depth) == target:
            return cost, i
        if state.ready:
            # Only the environment sees the target. Deliver one noisy cue.
            state.signal = target[0] if correct else ("^" if target[0] == "-" else "-")
    raise AssertionError("Target missed")


def evaluate(policy, accuracy):
    cost = probes = mass = F(0)
    for ray, length in LENGTH.items():
        for depth in range(1, length + 1):
            for correct, probability in [(True, accuracy), (False, 1 - accuracy)]:
                weight = probability / (len(LENGTH) * length)
                travel, count = trial(policy, accuracy, (ray, depth), correct)
                cost += weight * travel
                probes += weight * count
                mass += weight
    assert mass == 1
    return cost, probes


def main():
    with Path(__file__).with_name("results.csv").open("w", newline="") as out:
        writer = csv.writer(out, lineterminator="\n")
        writer.writerow(["accuracy", "policy", "travel", "probes", "travel_exact", "probes_exact"])
        for p in [F(0), F(1, 4), F(5, 12), F(1, 2), F(7, 12), F(3, 4), F(1)]:
            for policy in POLICIES:
                cost, probes = evaluate(policy, p)
                writer.writerow([str(p), policy, round(float(cost), 5), round(float(probes), 5), cost, probes])


if __name__ == "__main__":
    main()
