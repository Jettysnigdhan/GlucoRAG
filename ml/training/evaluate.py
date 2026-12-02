import numpy as np
import torch
from ml.models.tft_architecture import TemporalFusionGlucosePredictor
from ml.training.preprocess import CGMPreprocessor
from ml.training.config import ml_config
from ml.evaluation.metrics import evaluate_predictions

def run_evaluation(model_path: str = "ml/models/tft_checkpoint.pth"):
    print("Evaluating Model Performance on Test Horizons (15m, 30m, 60m)...")
    preprocessor = CGMPreprocessor()
    
    # Generate test sequence
    timestamps = 3 * 24 * 12
    time = np.linspace(0, 3 * 24, timestamps)
    series = np.clip(120 + 25 * np.sin(2 * np.pi * time / 24) + np.random.normal(0, 4, timestamps), 65, 230)
    
    X, y = preprocessor.create_sliding_windows(series)
    _, _, (X_test, y_test) = preprocessor.train_val_test_split(X, y)
    
    # True values in mg/dL
    y_test_mgdl = preprocessor.denormalize(y_test)
    
    # Run predictions
    model = TemporalFusionGlucosePredictor(
        lookback_steps=ml_config.LOOKBACK_STEPS,
        forecast_steps=ml_config.FORECAST_STEPS,
        hidden_dim=ml_config.HIDDEN_DIM
    )
    model.eval()
    
    with torch.no_grad():
        preds = model(torch.from_numpy(X_test))
        # Quantile 50% (median point prediction)
        median_preds = preds[:, :, 1].numpy()
        pred_mgdl = preprocessor.denormalize(median_preds)
        
    # Evaluate at 15m (step 3), 30m (step 6), 60m (step 12)
    step_indices = {"15_min": 2, "30_min": 5, "60_min": 11}
    results = {}
    for horizon, idx in step_indices.items():
        metrics = evaluate_predictions(y_test_mgdl[:, idx], pred_mgdl[:, idx])
        results[horizon] = metrics
        print(f"\n--- Metrics for Horizon {horizon} ---")
        print(f"MAE:  {metrics['mae']} mg/dL")
        print(f"RMSE: {metrics['rmse']} mg/dL")
        print(f"MAPE: {metrics['mape']}%")
        print(f"Clarke Error Grid Zone A+B: {metrics['clarke_grid']['zone_a_plus_b']}%")
        
    return results

if __name__ == "__main__":
    run_evaluation()
