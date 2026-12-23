from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.db import open_database
from app.main import app
from app.migrate import migrate

client = TestClient(app)


def test_dashboard_matches_listing() -> None:
    response = client.get("/dashboard")
    assert response.status_code == 200
    dashboard = response.json()

    listing = client.get("/claims", params={"page_size": 50}).json()
    assert dashboard["total"] == listing["total"] == 24
    assert dashboard["awaitingAnalysis"] == 6
    assert dashboard["pendingDocumentation"] == dashboard["humanReview"] == 3
    assert dashboard["repairTotalCents"] == 12_674_010
    assert dashboard["averageAnalysisMinutes"] == 146
    assert [day["count"] for day in dashboard["dailyVolume"]] == [1, 2, 4, 2, 5, 3, 7]
    assert dashboard["recentClaims"] == listing["items"][:5]
    assert listing["items"][1]["repairCents"] is None


@pytest.mark.parametrize("q", ["  joao  ", "JOÃO", "SIN-2026-0011", "ford ka"])
def test_search_with_status(q: str) -> None:
    response = client.get("/claims", params={"q": q, "status": "Rejected"})
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["items"][0]["insured"] == "João Freitas"


def test_pagination_is_stable_and_ends_with_an_empty_page() -> None:
    pages = [client.get("/claims", params={"page": page}).json() for page in range(1, 5)]
    assert [len(page["items"]) for page in pages] == [8, 8, 8, 0]
    assert all(page["total"] == 24 and page["pageSize"] == 8 for page in pages)
    ids = [claim["id"] for page in pages for claim in page["items"]]
    assert ids == sorted(set(ids), reverse=True)


def test_empty_filter_result() -> None:
    response = client.get("/claims", params={"q": "joao", "status": "Approved"})
    assert response.status_code == 200
    assert response.json() == {"items": [], "total": 0, "page": 1, "pageSize": 8}


@pytest.mark.parametrize("params", [{"status": "unknown"}, {"page": 0}, {"page_size": 51}, {"q": "x" * 121}])
def test_rejects_invalid_query_parameters(params: dict[str, str | int]) -> None:
    assert client.get("/claims", params=params).status_code == 422


def test_health() -> None:
    assert client.get("/health").json() == {"status": "ok"}


registration = {
    "insured": "Regina Teste",
    "policyNumber": "AP-1042",
    "vehicle": "Toyota Yaris",
    "plate": "abc-1d23",
    "driver": "José Teste",
    "accidentDate": "2025-11-20",
    "city": "Salvador, BA",
    "accidentLocation": "Av. de teste, 100",
    "description": "Colisão traseira sem vítimas.",
}


def test_registration_persists_and_keeps_demo_records() -> None:
    headers = {"Idempotency-Key": str(uuid4())}
    response = client.post("/claims", json=registration, headers=headers)
    assert response.status_code == 201, response.text
    claim = response.json()
    assert claim["status"] == "Received"
    assert claim["repairCents"] is None

    migrate(seed_demo=True)
    with open_database() as database:
        row = database.execute(
            "SELECT policy_number, plate, driver, accident_date, accident_location, description "
            "FROM claims WHERE id = %s",
            (claim["id"],),
        ).fetchone()
    assert row["policy_number"] == "AP-1042"
    assert row["plate"] == "ABC1D23"
    assert row["driver"] == "José Teste"
    assert row["accident_date"].isoformat() == "2025-11-20"
    assert row["accident_location"] == "Av. de teste, 100"
    assert row["description"] == "Colisão traseira sem vítimas."
    assert client.get("/claims", params={"q": "regina teste"}).json()["items"] == [claim]
    assert client.get("/dashboard").json()["total"] == 25

    repeated = client.post("/claims", json=registration, headers=headers)
    assert repeated.status_code == 201
    assert repeated.json()["id"] == claim["id"]
    assert client.get("/dashboard").json()["total"] == 25
    changed = client.post("/claims", json={**registration, "driver": "Outro"}, headers=headers)
    assert changed.status_code == 409


@pytest.mark.parametrize(
    "changes",
    [{"insured": "  "}, {"plate": "inválida"}, {"accidentDate": "2099-01-01"}, {"driver": None}],
)
def test_registration_rejects_invalid_data(changes: dict) -> None:
    response = client.post(
        "/claims",
        json={**registration, **changes},
        headers={"Idempotency-Key": str(uuid4())},
    )
    assert response.status_code == 422
    assert client.get("/dashboard").json()["total"] == 24


def test_concurrent_retries_create_one_claim() -> None:
    headers = {"Idempotency-Key": str(uuid4())}
    with ThreadPoolExecutor(max_workers=2) as executor:
        requests = [
            executor.submit(client.post, "/claims", json=registration, headers=headers)
            for _ in range(2)
        ]
        first, second = [request.result() for request in requests]

    assert first.status_code == second.status_code == 201
    assert first.json()["id"] == second.json()["id"]
    assert client.get("/dashboard").json()["total"] == 25
