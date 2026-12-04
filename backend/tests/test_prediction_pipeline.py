import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.session import init_db, SessionLocal
from app.database.seed import seed_database
from app.ml.type1.tft_inference import Type1TFTInference
from app.ml.type1.lstm_inference import Type1LSTMInference
from app.ml.model_registry import model_registry


@pytest.fixture(scope="module", autouse=True)
def setup_db():
    init_db()
    db = SessionLocal()
    seed_database(db)
    db.close()
    yield


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


def test_diabetes_type_validation_and_persistence(client):
    # Invalid value rejected
    bad = client.put("/api/users/me/diabetes-type", json={"diabetes_type": "invalid_type"})
    assert bad.status_code == 422

    # Valid values persisted and restored
    for dtype in ("type_2", "other", "unknown", "type_1"):
        res = client.put("/api/users/me/diabetes-type", json={"diabetes_type": dtype})
        assert res.status_code == 200
        assert res.json()["diabetes_type"] == dtype

        get_res = client.get("/api/users/me/diabetes-type")
        assert get_res.status_code == 200
        assert get_res.json()["diabetes_type"] == dtype


def test_type_1_routing_and_explicit_unavailability(client):
    client.put("/api/users/me/diabetes-type", json={"diabetes_type": "type_1"})

    avail = client.get("/api/predictions/availability")
    assert avail.status_code == 200
    data = avail.json()
    assert data["diabetes_type"] == "type_1"
    assert data["routing"] == "type_1_models"
    assert "tft" in data["models"]
    assert "lstm" in data["models"]
    assert "type2_baseline" not in data["models"]

    pred = client.get("/api/predictions?minutes=60")
    assert pred.status_code == 200
    pdata = pred.json()
    assert pdata["diabetes_type"] == "type_1"
    assert pdata["prediction_status"] == "available"
    assert pdata["models"]["tft"]["status"] == "available"
    assert pdata["models"]["lstm"]["status"] == "available"
    assert len(pdata["models"]["tft"]["predictions"]) == 4
    assert len(pdata["models"]["lstm"]["predictions"]) == 4
    for pt in pdata["models"]["tft"]["predictions"]:
        assert pt["minutes"] in (15, 30, 45, 60)
        assert pt["lower"] <= pt["value"] <= pt["upper"]
    for pt in pdata["models"]["lstm"]["predictions"]:
        assert pt["minutes"] in (15, 30, 45, 60)
        assert pt["lower"] <= pt["value"] <= pt["upper"]
    assert pdata["ensemble"]["status"] == "not_configured"
    assert "disclaimer" in pdata


def test_type_2_routing_preserves_existing_pipeline(client):
    client.put("/api/users/me/diabetes-type", json={"diabetes_type": "type_2"})

    pred = client.get("/api/predictions?minutes=60")
    assert pred.status_code == 200
    pdata = pred.json()
    assert pdata["diabetes_type"] == "type_2"
    assert pdata["prediction_status"] == "available"
    assert "type2_baseline" in pdata["models"]
    assert pdata["models"]["type2_baseline"]["status"] == "available"
    assert len(pdata["models"]["type2_baseline"]["predictions"]) >= 2
    assert "tft" not in pdata["models"]


def test_other_and_unknown_no_automatic_model_assignment(client):
    for dtype in ("other", "unknown"):
        client.put("/api/users/me/diabetes-type", json={"diabetes_type": dtype})
        pred = client.get("/api/predictions?minutes=60")
        assert pred.status_code == 200
        pdata = pred.json()
        assert pdata["diabetes_type"] == dtype
        assert pdata["prediction_status"] == "no_model_assigned"
        assert pdata["models"] == {}

    # Restore default type_1
    client.put("/api/users/me/diabetes-type", json={"diabetes_type": "type_1"})


def test_type1_tft_and_lstm_wrappers_and_scaler():
    tft = Type1TFTInference()
    assert tft.is_available, f"TFT should load via isolated venv: {tft.unavailable_reason}"
    valid, err = tft.validate_input([120.0] * 10)
    assert not valid
    assert "48" in (err or "")

    res = tft.predict([120.0 + 0.2 * i for i in range(48)], horizon_minutes=60)
    assert res["status"] == "available"
    assert len(res["predictions"]) == 4

    lstm = Type1LSTMInference()
    assert lstm.is_available
    assert lstm.is_scaler_loaded
    lstm_res = lstm.predict([115.0 + i * 1.5 for i in range(12)], horizon_minutes=60)
    assert lstm_res["status"] == "available"
    assert len(lstm_res["predictions"]) == 4
    scaled = lstm.scale_values([39.6, 424.8])
    assert abs(scaled[0] - 0.0) < 1e-4
    assert abs(scaled[1] - 1.0) < 1e-4
    restored = lstm.inverse_scale_values(scaled.tolist())
    assert abs(restored[0] - 39.6) < 1e-2
    assert abs(restored[1] - 424.8) < 1e-2
