"""Brand books: load brands/*.toml, validate them and upsert them into the brands table (P0-04).

Run `uv run python -m discharge.brands` with DATABASE_URL set to seed the database.
"""

import os
import tomllib
from pathlib import Path

import psycopg
from psycopg.types.json import Jsonb

BRANDS_DIR = Path(__file__).parents[2] / "brands"
REQUIRED = {
    "id",
    "name",
    "platform",
    "guide_version",
    "status",
    "persona",
    "voice",
    "mix",
    "purpose",
    "schedule",
    "series",
    "banned_claims",
    "disclosures",
}


def load_all(directory: Path = BRANDS_DIR) -> list[dict]:
    books = []
    for path in sorted(directory.glob("*.toml")):
        book = tomllib.loads(path.read_text(encoding="utf-8"))
        if missing := REQUIRED - book.keys():
            raise ValueError(f"{path.name}: missing {sorted(missing)}")
        if book["id"] != path.stem:
            raise ValueError(f"{path.name}: id {book['id']!r} must match the file name")
        if (total := sum(book["mix"].values())) != 100:
            raise ValueError(f"{path.name}: mix adds up to {total}, not 100")
        books.append(book)
    return books


def seed(conn: psycopg.Connection, books: list[dict]) -> None:
    """Insert or update each brand. A changed guide must come with a higher guide_version,
    so posts made under an earlier version keep pointing at what they were made with."""
    for book in books:
        row = conn.execute(
            "select guide, guide_version from brands where id = %s", (book["id"],)
        ).fetchone()
        if row and row[0] != book and book["guide_version"] <= row[1]:
            raise ValueError(
                f"{book['id']}: guide changed; bump guide_version above {row[1]}"
            )
        conn.execute(
            "insert into brands (id, name, platform, guide, guide_version)"
            " values (%s, %s, %s, %s, %s)"
            " on conflict (id) do update set name = excluded.name,"
            " platform = excluded.platform, guide = excluded.guide,"
            " guide_version = excluded.guide_version",
            (
                book["id"],
                book["name"],
                book["platform"],
                Jsonb(book),
                book["guide_version"],
            ),
        )


if __name__ == "__main__":
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        seed(conn, load_all())
    print("Brands seeded.")
