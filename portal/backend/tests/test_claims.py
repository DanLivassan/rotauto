import pytest
from fastapi.testclient import TestClient

from app.main import app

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
