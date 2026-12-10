import psycopg
import pytest

CORE_TABLES = {
    "brands",
    "agents",
    "tasks",
    "content_items",
    "assets",
    "reviews",
    "publications",
    "metrics",
    "costs",
    "audit_log",
}


def test_core_tables_exist_with_rls(db):
    rows = db.execute(
        "select relname, relrowsecurity from pg_class "
        "where relnamespace = 'public'::regnamespace and relkind = 'r'"
    ).fetchall()
    assert CORE_TABLES <= {name for name, _ in rows}
    assert all(rls for name, rls in rows if name in CORE_TABLES)


def test_content_state_rejects_unknown_value(db):
    db.execute(
        "insert into brands (id, name, platform, guide) values ('b', 'B', 'x', '{}')"
    )
    with pytest.raises(psycopg.errors.CheckViolation):
        db.execute("insert into content_items (brand_id, state) values ('b', 'posted')")
