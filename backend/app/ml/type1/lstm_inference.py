import os
import math
from typing import Any, Dict, List, Optional, Tuple
import numpy as np

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
DEFAULT_SCALER_PATH = os.path.join(ARTIFACTS_DIR, "glucose_scaler_60_30_10.pkl")
CANDIDATE_LSTM_FILES = [
    os.path.join(ARTIFACTS_DIR, "lstm_model.pkl"),
    os.path.join(ARTIFACTS_DIR, "lstm_model.pth"),
    os.path.join(ARTIFACTS_DIR, "lstm_model.pt"),
    os.path.join(ARTIFACTS_DIR, "lstm_model.h5"),
]


class Type1LSTMInference:
    """
    Type 1 Diabetes LSTM inference wrapper.
    Loads `glucose_scaler_60_30_10.pkl` (MinMaxScaler on `glucose_mgdl`) and checks for
    trained LSTM model weights. If only the scaler is present without LSTM model weights,
    explicitly reports `unavailable` rather than fabricating predictions.
    """

    def __init__(self, scaler_path: str = DEFAULT_SCALER_PATH):
        self.scaler_path = scaler_path
        self.scaler: Any = None
        self.model: Any = None
        self.model_path: Optional[str] = None
        self.is_scaler_loaded: bool = False
        self.is_available: bool = False
        self.unavailable_reason: Optional[str] = None
        self._load()

    def _load(self) -> None:
        if os.path.exists(self.scaler_path):
            try:
                import joblib
                self.scaler = joblib.load(self.scaler_path)
                self.is_scaler_loaded = True
            except Exception as exc:
                self.is_scaler_loaded = False
                self.unavailable_reason = f"Failed to load Type 1 LSTM scaler ({type(exc).__name__}): {exc}"
                return
        else:
            self.unavailable_reason = f"Type 1 LSTM scaler not found at {self.scaler_path}"
            return

        for candidate in CANDIDATE_LSTM_FILES:
            if os.path.exists(candidate):
                self.model_path = candidate
                break

        if not self.model_path:
            self.is_available = False
            self.unavailable_reason = (
                "Type 1 LSTM model weights file not found in backend/app/ml/type1/artifacts/ "
                "(only MinMaxScaler glucose_scaler_60_30_10.pkl was provided)."
            )
            return

        self.is_available = False
        self.unavailable_reason = f"LSTM loader not yet bound to {self.model_path}"

    def scale_values(self, values: List[float]) -> np.ndarray:
        if not self.is_scaler_loaded or self.scaler is None:
            raise RuntimeError("Type 1 LSTM MinMaxScaler is not loaded.")
        arr = np.asarray(values, dtype=float).reshape(-1, 1)
        return self.scaler.transform(arr).reshape(-1)

    def inverse_scale_values(self, scaled_values: List[float]) -> np.ndarray:
        if not self.is_scaler_loaded or self.scaler is None:
            raise RuntimeError("Type 1 LSTM MinMaxScaler is not loaded.")
        arr = np.asarray(scaled_values, dtype=float).reshape(-1, 1)
        return self.scaler.inverse_transform(arr).reshape(-1)

    def validate_input(self, history: List[float]) -> Tuple[bool, Optional[str]]:
        if not history:
            return False, "No historical glucose readings provided for Type 1 LSTM."
        for v in history:
            if v is None or not math.isfinite(float(v)) or float(v) < 20.0 or float(v) > 600.0:
                return False, f"Invalid glucose reading in history: {v}"
        return True, None

    def predict(self, history: List[float], horizon_minutes: int = 60) -> Dict[str, Any]:
        if not self.is_available:
            return {
                "status": "unavailable",
                "reason": self.unavailable_reason or "Type 1 LSTM model is unavailable.",
                "predictions": [],
            }

        valid, err = self.validate_input(history)
        if not valid:
            return {
                "status": "unavailable",
                "reason": err,
                "predictions": [],
            }

        return {
            "status": "unavailable",
            "reason": self.unavailable_reason or "Type 1 LSTM model weights not loaded.",
            "predictions": [],
        }
