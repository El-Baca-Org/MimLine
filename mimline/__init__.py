from typing import NamedTuple


class Move(NamedTuple):
    direction: str
    order: int
    mode: str
    variant: str = "default"


class Outcome(NamedTuple):
    move: Move
    value: object



class MimLine:
    """A finite two-direction view and lazy movement in arbitrary directions."""

    def __init__(self, name, inEnd=1, outEnd=1, inDimension=2, outDimension=2,
                 *, nature=None, rules=None, roots=None):
        if roots is not None:
            roots = tuple(roots)
            if not roots or any(not isinstance(d, str) or not d.strip() for d in roots):
                raise ValueError("Provide at least one nonempty direction label")
            if len(set(roots)) != len(roots):
                raise ValueError("Duplicate root direction")
        self.roots = roots
        self.nature = nature
        # Each key pairs a direction with a choice of movement in that direction.
        self.rules = dict(rules or {})
        self.name = name
        self.centerArray = [1]
        self.info = f"""
        name = {name}
        inEnd = {inEnd}
        outEnd = {outEnd}
        inDimension = {inDimension}
        outDimension = {outDimension}
        """
        # The legacy two-ray projection cannot imply an undeclared opposite.
        if self.roots is not None:
            inEnd = inEnd if "-" in self.roots else 0
            outEnd = outEnd if "+" in self.roots else 0
        self.initialize_center_array(inEnd, outEnd, inDimension, outDimension)
        self.initialize_dimensional_center_array(inEnd, outEnd, inDimension, outDimension)

    def step(self, direction, order, variant="default"):
        """Adil atılım: evaluate the target directly from One."""
        self._validate(direction, order)
        rule = self.rules[direction, variant]
        return rule(self.nature, order)

    def sequential_step(self, direction, order, advance, variant="default"):
        """Start with step 2, then transform each preceding result."""
        self._validate(direction, order)
        result = self.step(direction, 2, variant)
        for k in range(3, order + 1):
            result = advance(self.nature, k, result)
        return result

    def mixed_steps(self):
        """Start from One with current nature. Apply feedback before yielding."""
        previous = None
        for move in self.nature.moves():
            self._validate(move.direction, move.order)
            if move.mode == "direct":
                key = (move.direction, move.variant)
                if key in self.rules:
                    value = self.step(move.direction, move.order, move.variant)
                else:
                    # A general rule can handle directions generated on demand.
                    value = self.nature.direct(move)
            elif move.mode == "sequential":
                if previous is None:
                    raise ValueError("The first move must be direct")
                value = self.nature.advance(move, previous)
            else:
                raise ValueError(f"Unknown movement mode: {move.mode!r}")
            previous = Outcome(move, value)
            evolve = getattr(self.nature, "evolve", None)
            if evolve is not None:
                evolve(previous)
            yield previous

    def _validate(self, direction, order):
        if not isinstance(direction, str) or not direction.strip():
            raise ValueError("Expected a nonempty direction label")
        if self.roots is not None and direction not in self.roots:
            raise ValueError(f"Undeclared direction: {direction!r}")
        if type(order) is not int or order < 2:
            raise ValueError("Movement orders start at 2")

    def initialize_center_array(self, inEnd, outEnd, inDimension, outDimension):
        for i in range(1, inEnd + 1):
            value = -(i + 1)
            self.centerArray.append(value)
        self.centerArray.sort()

        for i in range(outEnd):
            self.centerArray.append(i + 2)
        self.centerArray.sort()

    def initialize_dimensional_center_array(self, inEnd, outEnd, inDimension, outDimension):
        self.dimensional_centerArray = self.centerArray.copy()
        merkez = self.dimensional_centerArray.index(1)
        for i in range(inEnd + 1):
            if self.dimensional_centerArray[merkez - i] != 1:
                self.dimensional_centerArray[merkez - i] = [j for j in range(inDimension)]

        for i in range(outEnd + 1):
            if self.dimensional_centerArray[merkez + i] != 1:
                self.dimensional_centerArray[merkez + i] = [j for j in range(outDimension)]

    def horizon_view(self):
        """Mark the same horizon at both edges of the finite display."""
        return [0, *self.centerArray, 0]

    def display(self):
        print(f"Info: {self.info}")
        print(f"Center Array: {self.centerArray}")
        print(f"Dimensional Center Array: {self.dimensional_centerArray}")
