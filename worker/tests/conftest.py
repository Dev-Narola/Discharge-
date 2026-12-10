import os
import uuid
from pathlib import Path

import psycopg
import pytest
from psycopg.conninfo import make_conninfo

MIGRATIONS = sorted(
    (Path(__file__).parents[2] / "supabase" / "migrations").glob("*.sql")
)


@pytest.fixture
def db():
    """A fresh database with every migration applied, dropped afterwards.

    TEST_DATABASE_URL points at a server; existing databases on it are never touched.
    """
    server = os.environ.get("TEST_DATABASE_URL")
    if not server:
        pytest.skip("TEST_DATABASE_URL not set")
    name = f"discharge_test_{uuid.uuid4().hex[:8]}"
    with psycopg.connect(server, autocommit=True) as admin:
        admin.execute(f'create database "{name}"')
    try:
        with psycopg.connect(make_conninfo(server, dbname=name)) as conn:
            for path in MIGRATIONS:
                conn.execute(path.read_text(encoding="utf-8"))
            conn.commit()
            yield conn
    finally:
        with psycopg.connect(server, autocommit=True) as admin:
            admin.execute(f'drop database "{name}" with (force)')
