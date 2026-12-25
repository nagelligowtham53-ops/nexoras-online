"""Read-only live regression: python3 src/lib/__tests__/question-bank-access.integration.py."""
import json
import os
from pathlib import Path
import unittest
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def public_configuration():
    names = ("VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY")
    values = {name: os.environ.get(name, "") for name in names}
    config = Path(__file__).resolve().parents[3] / ".env"
    if config.exists():
        for line in config.read_text().splitlines():
            name, separator, value = line.partition("=")
            if separator and name.strip() in names and not values[name.strip()]:
                values[name.strip()] = value.strip().strip('"').strip("'")
    if not all(values.values()):
        raise AssertionError("Public application configuration is required for live access tests.")
    return values[names[0]], values[names[1]]


class QuestionBankAccess(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.base, cls.key = public_configuration()

    def request(self, table, query):
        request = Request(f"{self.base}/rest/v1/{table}?{query}", headers={"apikey": self.key, "Prefer": "count=exact", "User-Agent": "Mozilla/5.0"})
        try:
            with urlopen(request, timeout=20) as response:
                return response.status, json.load(response), response.headers.get("Content-Range", "")
        except HTTPError as error:
            return error.code, None, ""
        except URLError:
            raise AssertionError("The live question API could not be reached.") from None

    def test_inactive_and_unverified_rows_are_not_readable(self):
        for predicate in ("active=eq.false", "verified=eq.false"):
            status, rows, _ = self.request("questions", f"select=id&{predicate}&limit=1")
            self.assertEqual(status, 200)
            self.assertEqual(rows, [], "Public access must not return rejected or inactive questions.")

    def test_eligible_question_access_matches_safe_view(self):
        raw_status, _, raw_range = self.request("questions", "select=id&limit=1")
        view_status, rows, view_range = self.request("questions_public", "select=id&limit=1")
        self.assertEqual((raw_status, view_status), (206, 206), "Counted limited reads return partial content.")
        self.assertTrue(rows, "The existing safe question bank must remain readable.")
        self.assertEqual(raw_range.split("/")[-1], view_range.split("/")[-1])

    def test_answer_keys_remain_inaccessible(self):
        status, _, _ = self.request("questions", "select=correct_answer&limit=1")
        self.assertEqual(status, 401, "Public reads must not expose answer keys.")


if __name__ == "__main__":
    unittest.main(verbosity=2)