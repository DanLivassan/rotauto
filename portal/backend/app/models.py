import re
from datetime import date, datetime
from enum import StrEnum
from typing import Annotated
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict, NonNegativeInt, StringConstraints, field_validator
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


FieldText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
Description = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


class ClaimRegistration(APIModel):
    insured: FieldText
    policy_number: FieldText
    vehicle: FieldText
    plate: str
    driver: FieldText
    accident_date: date
    city: FieldText
    accident_location: FieldText
    description: Description

    @field_validator("plate")
    @classmethod
    def validate_plate(cls, plate: str) -> str:
        plate = plate.strip().upper().replace("-", "")
        if not re.fullmatch(r"[A-Z]{3}[0-9][A-Z0-9][0-9]{2}", plate):
            raise ValueError("Informe uma placa no formato ABC1234 ou ABC1D23.")
        return plate

    @field_validator("accident_date")
    @classmethod
    def validate_accident_date(cls, accident_date: date) -> date:
        if accident_date > datetime.now(ZoneInfo("America/Sao_Paulo")).date():
            raise ValueError("A data do acidente não pode estar no futuro.")
        return accident_date
