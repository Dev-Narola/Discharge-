import pytest

from discharge.brands import load_all, seed


def test_brand_books_load():
    assert {b["id"] for b in load_all()} == {"india_beauty", "intl_tech", "x_bip"}


def test_seed_requires_version_bump_for_changed_guide(db):
    books = load_all()
    seed(db, books)
    seed(db, books)  # unchanged: no-op

    changed = {**books[0], "series": ["New series"]}
    with pytest.raises(ValueError, match="bump guide_version"):
        seed(db, [changed])

    seed(db, [{**changed, "guide_version": 2}])
    assert db.execute(
        "select guide_version from brands where id = %s", (changed["id"],)
    ).fetchone() == (2,)
