import os
from collections.abc import Iterator

from psycopg import Connection, connect
from psycopg.rows import DictRow, dict_row


def open_database(url: str | None = None) -> Connection[DictRow]:
    return connect(url or os.environ["DATABASE_URL"], row_factory=dict_row, connect_timeout=4)


def get_database() -> Iterator[Connection[DictRow]]:
    with open_database() as database:
        yield database
