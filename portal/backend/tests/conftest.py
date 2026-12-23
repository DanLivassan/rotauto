import os
from uuid import uuid4

import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from app.db import open_database
from app.migrate import migrate


@pytest.fixture(autouse=True)
def isolated_database(monkeypatch: pytest.MonkeyPatch):
    url = os.environ.get("TEST_DATABASE_URL")
    if not url:
        pytest.fail("Defina TEST_DATABASE_URL para uma instância PostgreSQL de testes.")
    schema = f"eixo_test_{uuid4().hex}"
    identifier = sql.Identifier(schema)

    with open_database(url) as database:
        database.execute(sql.SQL("CREATE SCHEMA {}").format(identifier))

    monkeypatch.setenv("DATABASE_URL", make_conninfo(url, options=f"-c search_path={schema},public"))
    try:
        migrate(seed_demo=True)
        yield
    finally:
        with open_database(url) as database:
            database.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(identifier))
