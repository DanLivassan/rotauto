import argparse
import json
from pathlib import Path

from app.db import open_database

app_dir = Path(__file__).parent


def migrate(*, seed_demo: bool = False) -> None:
    with open_database() as database:
        database.execute("SELECT pg_advisory_xact_lock(271424227)")
        database.execute(
            "CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY)"
        )
        applied = {
            row["version"]
            for row in database.execute("SELECT version FROM schema_migrations")
        }

        for migration in sorted((app_dir / "migrations").glob("*.sql")):
            if migration.stem in applied:
                continue
            database.execute(migration.read_text(encoding="utf-8"))
            database.execute(
                "INSERT INTO schema_migrations (version) VALUES (%s)", (migration.stem,)
            )

        if seed_demo:
            rows = json.loads((app_dir / "claims.json").read_text(encoding="utf-8"))
            with database.cursor() as cursor:
                cursor.executemany(
                    """
                    INSERT INTO claims (
                        claim_number, insured, vehicle, city, received_at,
                        status, repair_cents, analysis_minutes
                    )
                    VALUES (
                        %(claim_number)s, %(insured)s, %(vehicle)s, %(city)s, %(received_at)s,
                        %(status)s, %(repair_cents)s, %(analysis_minutes)s
                    )
                    ON CONFLICT (claim_number) DO NOTHING
                    """,
                    [
                        {**row, "claim_number": int(row["id"].rsplit("-", 1)[1])}
                        for row in rows
                    ],
                )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--seed-demo", action="store_true")
    migrate(seed_demo=parser.parse_args().seed_demo)
