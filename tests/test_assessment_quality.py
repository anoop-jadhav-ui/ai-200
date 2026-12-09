from collections import Counter
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
BANKS = (
    "04-practice-exam-a.md", "05-practice-exam-b.md",
    "09-practice-exam-c.md", "11-service-and-integration-scenarios.md",
)


def length_cues(filename):
    source = (ROOT / filename).read_text(encoding="utf-8")
    keys = {
        match[1]: set(match[2].replace(" ", "").split(","))
        for match in re.finditer(
            r"^\|\s*(\d+(?:\.\d+)?)\s*\|\s*([A-E](?:, [A-E])*)\s*\|",
            source, re.M,
        )
    }
    questions = list(re.finditer(r"^### [QS](\d+(?:\.\d+)?).*$", source, re.M))
    guesses = Counter()
    single_ranks = Counter()
    for index, question in enumerate(questions):
        end = questions[index + 1].start() if index + 1 < len(questions) else len(source)
        body = source[question.end():end]
        options = [
            (match[1], len(re.sub(r"[`*]", "", match[2]).strip()))
            for match in re.finditer(r"^([A-E])\. (.+)$", body, re.M)
        ]
        required = 2 if "Choose TWO" in question[0] else 1
        answer = keys[question[1]]
        if len(answer) != required:
            raise AssertionError(f"{filename} {question[1]}: selection contract mismatch")
        for mode, reverse in (("longest", True), ("shortest", False)):
            ordered = sorted(options, key=lambda pair: pair[1], reverse=reverse)
            if {letter for letter, _ in ordered[:required]} == answer:
                guesses[mode] += 1
        if required == 1:
            ordered = sorted(options, key=lambda pair: pair[1])
            rank = next(i for i, (letter, _) in enumerate(ordered, 1) if letter in answer)
            single_ranks[rank] += 1
    return len(questions), guesses, single_ranks


class AssessmentQualityTests(unittest.TestCase):
    def test_length_only_strategies_do_not_dominate_a_bank(self):
        for filename in BANKS:
            with self.subTest(bank=filename):
                total, guesses, ranks = length_cues(filename)
                self.assertGreater(total, 0)
                for mode in ("longest", "shortest"):
                    self.assertLessEqual(guesses[mode] / total, .45, (mode, guesses))
                self.assertLessEqual(max(ranks.values()) / sum(ranks.values()), .50, ranks)


if __name__ == "__main__":
    unittest.main()
