from datetime import date, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from psycopg import Connection, Error, IsolationLevel
from psycopg.rows import DictRow

from app.db import get_database, open_database
from app.models import Claim, ClaimPage, ClaimRegistration, ClaimStatus, DailyVolume, Dashboard

app = FastAPI(title="Eixo · API de sinistros", version="0.2.0")
Database = Annotated[Connection[DictRow], Depends(get_database)]

summary_columns = "id, insured, vehicle, city, received_at, status, repair_cents, analysis_minutes"

claim_filter = """
    WHERE (%(status)s::text IS NULL OR status = %(status)s)
    AND (
        strpos(lower(public.unaccent(id)), lower(public.unaccent(%(search)s))) > 0
        OR strpos(lower(public.unaccent(insured)), lower(public.unaccent(%(search)s))) > 0
        OR strpos(lower(public.unaccent(vehicle)), lower(public.unaccent(%(search)s))) > 0
        OR strpos(lower(public.unaccent(city)), lower(public.unaccent(%(search)s))) > 0
    )
"""


@app.get("/health")
def health() -> dict[str, str]:
    try:
        with open_database() as database:
            database.execute("SELECT 1 FROM claims LIMIT 1")
    except (Error, KeyError) as error:
        raise HTTPException(503, "Banco de sinistros indisponível.") from error
    return {"status": "ok"}


@app.get("/claims")
def list_claims(
    database: Database,
    q: Annotated[str, Query(max_length=120)] = "",
    status: ClaimStatus | None = None,
    page: Annotated[int, Query(ge=1, le=2_147_483_647)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 8,
) -> ClaimPage:
    database.isolation_level = IsolationLevel.REPEATABLE_READ
    parameters = {
        "status": status,
        "search": q.strip(),
        "limit": page_size,
        "offset": (page - 1) * page_size,
    }
    total = database.execute("SELECT count(*) AS total FROM claims " + claim_filter, parameters).fetchone()
    rows = database.execute(
        f"""
        SELECT {summary_columns} FROM claims {claim_filter}
        ORDER BY received_at DESC, claim_number DESC
        LIMIT %(limit)s OFFSET %(offset)s
        """,
        parameters,
    )
    return ClaimPage(
        items=[Claim.model_validate(row) for row in rows],
        total=total["total"],
        page=page,
        page_size=page_size,
    )


@app.post("/claims", status_code=201)
def create_claim(
    payload: ClaimRegistration,
    database: Database,
    idempotency_key: Annotated[UUID, Header(alias="Idempotency-Key")],
) -> Claim:
    fields = payload.model_dump()
    row = database.execute(
        f"""
        INSERT INTO claims (
            request_id, insured, policy_number, vehicle, plate, driver,
            accident_date, city, accident_location, description
        )
        VALUES (
            %(request_id)s, %(insured)s, %(policy_number)s, %(vehicle)s, %(plate)s,
            %(driver)s, %(accident_date)s, %(city)s, %(accident_location)s, %(description)s
        )
        ON CONFLICT (request_id) DO NOTHING
        RETURNING {summary_columns}
        """,
        {**fields, "request_id": idempotency_key},
    ).fetchone()

    if row is None:
        row = database.execute(
            "SELECT * FROM claims WHERE request_id = %s", (idempotency_key,)
        ).fetchone()
        if any(row[field] != value for field, value in fields.items()):
            raise HTTPException(409, "Este envio já registrou um sinistro com outros dados.")

    claim = Claim.model_validate(row)
    database.commit()
    return claim


@app.get("/dashboard")
def dashboard(database: Database) -> Dashboard:
    database.isolation_level = IsolationLevel.REPEATABLE_READ
    totals = database.execute(
        """
        SELECT count(*) AS total,
               count(*) FILTER (WHERE status = 'Received') AS awaiting_analysis,
               count(*) FILTER (WHERE status = 'PendingDocumentation') AS pending_documentation,
               count(*) FILTER (WHERE status = 'HumanReview') AS human_review,
               coalesce(sum(repair_cents), 0) AS repair_total_cents,
               round(avg(analysis_minutes) FILTER (
                   WHERE status IN ('Approved', 'Rejected')
               )) AS average_analysis_minutes,
               max(received_at) AS latest_received
        FROM claims
        """
    ).fetchone()
    period_end = totals.pop("latest_received") or date.today()
    period_start = period_end - timedelta(days=6)
    daily_counts = {
        row["received_at"]: row["count"]
        for row in database.execute(
            """
            SELECT received_at, count(*) AS count FROM claims
            WHERE received_at BETWEEN %s AND %s
            GROUP BY received_at
            """,
            (period_start, period_end),
        )
    }
    recent = database.execute(
        f"""
        SELECT {summary_columns} FROM claims
        ORDER BY received_at DESC, claim_number DESC LIMIT 5
        """
    )
    return Dashboard(
        **totals,
        daily_volume=[
            DailyVolume(date=day, count=daily_counts.get(day, 0))
            for day in (period_start + timedelta(days=offset) for offset in range(7))
        ],
        recent_claims=[Claim.model_validate(row) for row in recent],
    )
