from collections import Counter
from datetime import date, timedelta
from enum import StrEnum
from math import floor
from pathlib import Path
from statistics import fmean
from typing import Annotated
from unicodedata import category, normalize

from fastapi import FastAPI, Query
from pydantic import BaseModel, ConfigDict, NonNegativeInt, TypeAdapter
from pydantic.alias_generators import to_camel


class ClaimStatus(StrEnum):
    RECEIVED = "Received"
    PENDING_DOCUMENTATION = "PendingDocumentation"
    UNDER_ANALYSIS = "UnderAnalysis"
    HUMAN_REVIEW = "HumanReview"
    APPROVED = "Approved"
    REJECTED = "Rejected"


class APIModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, validate_by_name=True)


class Claim(APIModel):
    id: str
    insured: str
    vehicle: str
    city: str
    received_at: date
    status: ClaimStatus
    repair_cents: NonNegativeInt | None
    analysis_minutes: NonNegativeInt | None


class ClaimPage(APIModel):
    items: list[Claim]
    total: NonNegativeInt
    page: int
    page_size: int


class DailyVolume(APIModel):
    date: date
    count: NonNegativeInt


class Dashboard(APIModel):
    total: NonNegativeInt
    awaiting_analysis: NonNegativeInt
    pending_documentation: NonNegativeInt
    human_review: NonNegativeInt
    repair_total_cents: NonNegativeInt
    average_analysis_minutes: NonNegativeInt | None
    daily_volume: list[DailyVolume]
    recent_claims: list[Claim]


def search_key(value: str) -> str:
    return "".join(
        char for char in normalize("NFD", value) if not category(char).startswith("M")
    ).lower().strip()


claims = sorted(
    TypeAdapter(list[Claim]).validate_json(Path(__file__).with_name("claims.json").read_bytes()),
    key=lambda claim: (claim.received_at, claim.id),
    reverse=True,
)

app = FastAPI(title="Eixo · API de sinistros", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/claims")
def list_claims(
    q: Annotated[str, Query(max_length=120)] = "",
    status: ClaimStatus | None = None,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 8,
) -> ClaimPage:
    search = search_key(q)
    matches = [
        claim
        for claim in claims
        if (status is None or claim.status == status)
        and any(
            search in search_key(field)
            for field in (claim.id, claim.insured, claim.vehicle, claim.city)
        )
    ]
    offset = (page - 1) * page_size
    return ClaimPage(
        items=matches[offset : offset + page_size],
        total=len(matches),
        page=page,
        page_size=page_size,
    )


@app.get("/dashboard")
def dashboard() -> Dashboard:
    status_counts = Counter(claim.status for claim in claims)
    daily_counts = Counter(claim.received_at for claim in claims)
    period_end = claims[0].received_at if claims else date.today()
    last_week = [period_end - timedelta(days=offset) for offset in range(6, -1, -1)]
    durations = [
        claim.analysis_minutes
        for claim in claims
        if claim.status in (ClaimStatus.APPROVED, ClaimStatus.REJECTED)
        and claim.analysis_minutes is not None
    ]

    return Dashboard(
        total=len(claims),
        awaiting_analysis=status_counts[ClaimStatus.RECEIVED],
        pending_documentation=status_counts[ClaimStatus.PENDING_DOCUMENTATION],
        human_review=status_counts[ClaimStatus.HUMAN_REVIEW],
        repair_total_cents=sum(claim.repair_cents or 0 for claim in claims),
        average_analysis_minutes=floor(fmean(durations) + 0.5) if durations else None,
        daily_volume=[DailyVolume(date=day, count=daily_counts[day]) for day in last_week],
        recent_claims=claims[:5],
    )
