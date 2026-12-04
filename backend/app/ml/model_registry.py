from typing import Any, Dict
from app.schemas import normalize_diabetes_type
from app.ml.predictors import get_predictor
from app.ml.type1.tft_inference import Type1TFTInference
from app.ml.type1.lstm_inference import Type1LSTMInference


class ModelRegistry:
    """
    Central diabetes-type model router.
    - type_1 -> Type 1 TFT + Type 1 LSTM (strictly isolated from Type 2)
    - type_2 -> Existing Type 2 baseline/TFT predictor pipeline
    - other / unknown -> No automatic model assignment
    """

    def __init__(self) -> None:
        self._type1_tft: Type1TFTInference | None = None
        self._type1_lstm: Type1LSTMInference | None = None

    def get_type1_tft(self) -> Type1TFTInference:
        if self._type1_tft is None:
            self._type1_tft = Type1TFTInference()
        return self._type1_tft

    def get_type1_lstm(self) -> Type1LSTMInference:
        if self._type1_lstm is None:
            self._type1_lstm = Type1LSTMInference()
        return self._type1_lstm

    def get_type2_predictor(self):
        return get_predictor("baseline")

    def get_availability(self, diabetes_type: str) -> Dict[str, Any]:
        dtype = normalize_diabetes_type(diabetes_type)

        if dtype == "type_1":
            tft = self.get_type1_tft()
            lstm = self.get_type1_lstm()
            return {
                "diabetes_type": "type_1",
                "routing": "type_1_models",
                "models": {
                    "tft": {
                        "status": "available" if tft.is_available else "unavailable",
                        "reason": tft.unavailable_reason,
                        "artifact": tft.artifact_path,
                    },
                    "lstm": {
                        "status": "available" if lstm.is_available else "unavailable",
                        "reason": lstm.unavailable_reason,
                        "scaler_loaded": lstm.is_scaler_loaded,
                    },
                },
            }

        if dtype == "type_2":
            return {
                "diabetes_type": "type_2",
                "routing": "type_2_existing_models",
                "models": {
                    "type2_baseline": {
                        "status": "available",
                        "reason": None,
                    }
                },
            }

        return {
            "diabetes_type": dtype if dtype in ("other", "unknown") else "unknown",
            "routing": "none",
            "models": {},
            "reason": "No automatic prediction model is assigned for 'other' or 'unknown' diabetes types.",
        }


model_registry = ModelRegistry()
