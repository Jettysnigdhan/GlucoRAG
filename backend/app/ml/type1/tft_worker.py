"""
Persistent Type 1 TFT inference worker executed inside the isolated
`.venv_type1_tft` environment (PyTorch Forecasting + NumPy 2.x + sklearn 1.6.1).
Reads one JSON request per line on stdin and writes one JSON response per line on stdout.
"""
import json
import math
import os
import pickle
import sys
import warnings

warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import torch
from pytorch_forecasting import TemporalFusionTransformer, TimeSeriesDataSet


ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
DEFAULT_TFT_PATH = os.path.join(ARTIFACTS_DIR, "tft_model.pkl")


def load_tft_bundle(artifact_path: str = DEFAULT_TFT_PATH):
    with open(artifact_path, "rb") as f:
        payload = pickle.load(f)

    hp = dict(payload["hyperparameters"])
    dp = hp.pop("dataset_parameters")
    model = TemporalFusionTransformer(**hp)
    missing, unexpected = model.load_state_dict(payload["state_dict"], strict=True)
    if missing or unexpected:
        raise RuntimeError(f"TFT state_dict mismatch: missing={missing}, unexpected={unexpected}")
    model.eval()

    enc_len = int(payload.get("encoder_length", 48))
    pred_len = int(payload.get("prediction_length", 4))
    default_duration = 5.0
    if isinstance(dp, dict) and "scalers" in dp and "diabetes_duration_years" in dp["scalers"]:
        try:
            default_duration = float(dp["scalers"]["diabetes_duration_years"].mean_[0])
        except Exception:
            default_duration = 5.0

    return model, dp, enc_len, pred_len, default_duration


def run_inference(model, dp, enc_len: int, pred_len: int, default_duration: float, req: dict) -> dict:
    history = req.get("history", [])
    static = req.get("static_features") or {}

    if len(history) < enc_len:
        return {
            "status": "unavailable",
            "reason": f"Insufficient history: need {enc_len}, got {len(history)}",
            "predictions": [],
        }

    enc_vals = [float(v) for v in history[-enc_len:]]
    for v in enc_vals:
        if not math.isfinite(v) or v < 20.0 or v > 600.0:
            return {"status": "unavailable", "reason": f"Invalid glucose value: {v}", "predictions": []}

    total_len = enc_len + pred_len
    all_vals = enc_vals + [enc_vals[-1]] * pred_len

    age_years = float(static.get("age", 24.0))
    height_cm = float(static.get("height", 170.0))
    height_m = height_cm / 100.0 if height_cm > 3.0 else height_cm
    weight_kg = float(static.get("weight", 68.0))
    duration_years = float(static.get("diabetes_duration_years", default_duration))
    gender_code = str(static.get("gender_code", "nan"))
    if gender_code not in ("nan", "1", "2"):
        gender_code = "nan"

    df = pd.DataFrame(
        {
            "series_id": [str(static.get("series_id", "user_1"))] * total_len,
            "time_idx": list(range(total_len)),
            "glucose_mgdl": all_vals,
            "gender_code": [gender_code] * total_len,
            "age_years": [age_years] * total_len,
            "height_m": [height_m] * total_len,
            "weight_kg": [weight_kg] * total_len,
            "diabetes_duration_years": [duration_years] * total_len,
        }
    )

    ds = TimeSeriesDataSet.from_parameters(dp, df, predict=True, stop_randomization=True)
    loader = ds.to_dataloader(train=False, batch_size=1, num_workers=0)

    with torch.no_grad():
        batch_x, _ = next(iter(loader))
        out = model(batch_x)
        # out["prediction"] is already inverse-transformed to original glucose scale by TFT.forward -> transform_output
        q_tensor = out["prediction"][0].detach().cpu().numpy()  # shape: (pred_len, 7)

    # Quantiles in PyTorch Forecasting QuantileLoss: [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98]
    predictions = []
    horizon_minutes = int(req.get("horizon_minutes", 60))
    step_minutes = 15
    for idx in range(q_tensor.shape[0]):
        mins = (idx + 1) * step_minutes
        if mins > horizon_minutes:
            continue
        q10 = float(q_tensor[idx, 1])
        q50 = float(q_tensor[idx, 3])
        q90 = float(q_tensor[idx, 5])
        if not (math.isfinite(q10) and math.isfinite(q50) and math.isfinite(q90)):
            return {"status": "unavailable", "reason": "Non-finite TFT output generated.", "predictions": []}
        predictions.append(
            {
                "minutes": mins,
                "value": round(q50, 1),
                "lower": round(min(q10, q50), 1),
                "upper": round(max(q90, q50), 1),
            }
        )

    return {"status": "available", "reason": None, "predictions": predictions}


def main():
    artifact_path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_TFT_PATH
    try:
        model, dp, enc_len, pred_len, default_duration = load_tft_bundle(artifact_path)
        sys.stdout.write(json.dumps({"ready": True, "encoder_length": enc_len, "prediction_length": pred_len}) + "\n")
        sys.stdout.flush()
    except Exception as exc:
        sys.stdout.write(json.dumps({"ready": False, "error": f"{type(exc).__name__}: {exc}"}) + "\n")
        sys.stdout.flush()
        sys.exit(1)

    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
            res = run_inference(model, dp, enc_len, pred_len, default_duration, req)
        except Exception as exc:
            res = {"status": "unavailable", "reason": f"{type(exc).__name__}: {exc}", "predictions": []}
        sys.stdout.write(json.dumps(res) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    main()
