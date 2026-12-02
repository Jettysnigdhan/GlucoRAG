import torch
import torch.nn as nn
from typing import Tuple

class GatedResidualNetwork(nn.Module):
    """Gated Residual Network (GRN) component of Temporal Fusion Transformers"""
    def __init__(self, input_dim: int, hidden_dim: int, output_dim: int, dropout: float = 0.1):
        super().__init__()
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.elu = nn.ELU()
        self.fc2 = nn.Linear(hidden_dim, output_dim)
        self.dropout = nn.Dropout(dropout)
        self.gate = nn.Linear(hidden_dim, output_dim)
        self.sigmoid = nn.Sigmoid()
        self.layer_norm = nn.LayerNorm(output_dim)
        self.skip = nn.Linear(input_dim, output_dim) if input_dim != output_dim else nn.Identity()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        residual = self.skip(x)
        h = self.elu(self.fc1(x))
        h = self.dropout(h)
        out = self.fc2(h)
        gate = self.sigmoid(self.gate(h))
        gated = gate * out
        return self.layer_norm(residual + gated)


class TemporalFusionGlucosePredictor(nn.Module):
    """
    Research-aligned PyTorch model architecture inspired by Temporal Fusion Transformer (TFT).
    Processes 120-minute historical sequence (24 steps of 5-min intervals)
    and predicts multi-horizon values for 15m, 30m, 45m, 60m with quantile predictions (q10, q50, q90).
    """
    def __init__(self, lookback_steps: int = 24, forecast_steps: int = 12, hidden_dim: int = 64, num_heads: int = 4, num_quantiles: int = 3):
        super().__init__()
        self.lookback_steps = lookback_steps
        self.forecast_steps = forecast_steps
        self.hidden_dim = hidden_dim
        
        # Temporal encoder
        self.input_embed = nn.Linear(1, hidden_dim)
        self.lstm = nn.LSTM(input_size=hidden_dim, hidden_size=hidden_dim, num_layers=2, batch_first=True)
        
        # Self-attention mechanism
        self.attention = nn.MultiheadAttention(embed_dim=hidden_dim, num_heads=num_heads, batch_first=True)
        
        # Gated post-processing
        self.grn = GatedResidualNetwork(hidden_dim, hidden_dim, hidden_dim)
        
        # Multi-horizon multi-quantile output heads: (forecast_steps, 3 quantiles: 10%, 50%, 90%)
        self.head = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim),
            nn.ReLU(),
            nn.Linear(hidden_dim, forecast_steps * num_quantiles)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x shape: (batch_size, lookback_steps, 1) or (batch_size, lookback_steps)
        if x.dim() == 2:
            x = x.unsqueeze(-1)
            
        emb = self.input_embed(x)
        lstm_out, _ = self.lstm(emb)
        attn_out, _ = self.attention(lstm_out, lstm_out, lstm_out)
        fused = self.grn(attn_out[:, -1, :])  # take latest representation
        
        out = self.head(fused)  # shape: (batch_size, forecast_steps * 3)
        return out.view(-1, self.forecast_steps, 3)
