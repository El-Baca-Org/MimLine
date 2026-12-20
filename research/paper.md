# When should a searcher follow a cue? An exact three-ray case study in MimLine

Research manuscript · reproducible pilot study · author attribution pending

## Abstract

A searcher can compute its next destination from a fixed origin or from its last position. Does changing this reference reduce travel, and when does an observation justify changing direction? We separate these questions in a finite search problem with three unequal rays. We enumerate every target and binary cue outcome, then verify expectations analytically. With cue accuracy 0.75, following advice reduces expected travel from 20.167 to 17.500 relative to the shorter-remaining-ray policy. At chance accuracy it increases travel to 21.500. A reliability-aware ordering rule ignores the cue between accuracies 5/12 and 7/12. Computing an unchanged itinerary entirely from the origin gives identical travel. These results isolate a decision effect in a small model and do not establish a general advantage for the software.

## 1. Question and context

[Star search with turn costs](https://arxiv.org/abs/cs/0406045) studies travel on rays from a common origin under an online competitive criterion. [Searching trees with permanently noisy advice](https://arxiv.org/abs/1611.01403) studies local unreliable pointers. We instead use a known prior and one binary observation. Work on [stochastic resetting](https://doi.org/10.1088/1751-8121/ab7cfe) and [learning to reset](https://arxiv.org/abs/2503.11330) motivates distinguishing an actual return from a change of computational reference. Our controller uses known reliability and does no training.

## 2. Representation

One is the persistent origin. Its nature is mutable state T. A move names a direction, a target number, a reference mode and a rule variant. Direction labels carry no required opposite or coordinate axis. A direct rule computes the target from One with current T. A sequential rule uses the previous outcome as well. Feedback updates T before the next decision. The common horizon 0 has no role in travel costs.

A simple invariance follows. For a fixed sequence of visited vertices starting at the origin, travel is the sum of distances between consecutive vertices. Replacing any reference mode while preserving all vertices leaves every summand unchanged. This holds for any edge lengths. It need not hold if the implementation charges a separate fee for computing or physically resetting a reference.

## 3. Protocol

Three rays (+, −, ^) have 6, 10 and 14 unit edges respectively. Each ray has prior probability 1/3. Conditional on the ray, the target is uniform over its positive integer depths. The searcher visits all depths in increasing order on each selected ray until detection, which is perfect. Depth d has target number d+1. All policies scan + first. A failed first scan enables a free cue naming one remaining ray. It is correct with probability p independently of depth and equally reliable on both rays.

A ray change costs the old depth plus the new depth. Within a ray, travel costs the absolute depth difference. One probe is charged per inspected vertex. Backtracking through inspected vertices costs travel only. Search ends at detection without a final return. Every policy reaches all 30 possible targets within 30 probes.

The short and long policies choose the shorter or longer remaining ray first. Follow accepts the cue and invert chooses the other ray. Bayes minimizes conditional expected travel among the two complete-ray orders. Direct duplicates short using origin-relative targets throughout. Other policies use a direct move at each ray entrance and sequential moves within it.

At each of seven reliability values we evaluate six policies on 30 targets and both cue outcomes, including zero-weight cases. Each branch has weight p/(3L) or (1−p)/(3L) for target-ray length L. Duplicate branches before a cue is needed sum to the correct marginal probability. The 2,520 executions form a weighted enumeration, not independent samples. No sampling interval or significance test is needed.

## 4. Derivation

Conditional on missing +, the remaining priors are equal. Let q be the posterior probability of the short ray. Searching short first adds expected wasted travel 20(1−q), versus 28q for long first. The common return from + and the final target depth cancel. Choose short when q ≥ 5/12. The posterior is p after a short cue and 1−p after a long cue. Thus below 5/12 invert, above 7/12 follow, and in between choose short. At either boundary one cue permits a tie.

Mean target depth is (3.5 + 5.5 + 7.5)/3 = 5.5. The first failed scan contributes 12 × 2/3 = 8 expected travel. Let W denote the unconditional expected length of an incorrectly selected second ray, counting zero when no such error occurs. Expected travel is 13.5 + 2W and expected probes are 9.5 + W. For short, long, follow and invert respectively, W equals 10/3, 14/3, 8(1−p) and 8p. Bayes takes the minimum. These four policies exhaust the deterministic mappings from one binary cue to two orders. Randomizing between them cannot lower the minimum.

## 5. Results

Expected travel in edge units, rounded to three decimals. Direct equals short throughout. Exact fractions and probe counts appear in [results.csv](results.csv).

| Cue accuracy | Short | Long | Follow | Invert | Bayes |
|---|---:|---:|---:|---:|---:|
| 0 | 20.167 | 22.833 | 29.500 | 13.500 | 13.500 |
| 1/4 | 20.167 | 22.833 | 25.500 | 17.500 | 17.500 |
| 5/12 | 20.167 | 22.833 | 22.833 | 20.167 | 20.167 |
| 1/2 | 20.167 | 22.833 | 21.500 | 21.500 | 20.167 |
| 7/12 | 20.167 | 22.833 | 20.167 | 22.833 | 20.167 |
| 3/4 | 20.167 | 22.833 | 17.500 | 25.500 | 17.500 |
| 1 | 20.167 | 22.833 | 13.500 | 29.500 | 13.500 |

At p = 3/4, follow saves 16/121 of expected travel (13.22%) and reduces expected probes from 12.833 to 11.500 relative to short. At p = 1/2 it costs 8/121 more travel (6.61%). A useful cue must compensate for the expense of incorrectly committing to the longer ray.

## 6. Interpretation and limits

A possible application is deciding whether a noisy diagnostic warrants inspecting a longer branch of a physical network. Applicability depends on calibration, inspection costs and whether a complete branch must be scanned. The example fixes the first ray, forbids partial scans, assumes free information and uses a single graph. It compares policies within the same engine. The calculation can also be implemented with a conventional state machine. No software speedup, novelty of the ordering rule, or general optimality over search paths follows.

A stronger test would vary priors and ray lengths, estimate reliability on separate observations, charge for sensing, and compare against a controller allowed to interrupt scans. A separate representation study should compare implementations with identical target sequences and feedback.

## Reproduction and disclosure

From the repository root run `python3 -B -m research.experiment` followed by `python3 -B -m unittest discover -s math-T`. Only the Python standard library is needed. [Source](experiment.py) uses exact rational weights. [Independent formula checks](../math-T/test_search.py) cover 13 reliability levels. No human participants or external datasets were involved. An OpenAI assistant generated implementation, analysis and manuscript text from the project owner's conceptual instructions. Human review and author approval remain pending.
