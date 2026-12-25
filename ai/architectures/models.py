"""Three small temporal classifiers over [B, T, F] landmark features."""
import torch
from torch import nn


class BiGRU(nn.Module):
    def __init__(self, f, n, h=64):
        super().__init__()
        self.rnn = nn.GRU(f, h, batch_first=True, bidirectional=True)
        self.head = nn.Sequential(nn.Dropout(0.4), nn.Linear(2 * h, n))

    def forward(self, x):
        return self.head(self.rnn(x)[0].mean(1))


class TCN(nn.Module):
    def __init__(self, f, n, c=64):
        super().__init__()
        layers, prev = [], f
        for d in (1, 2, 4):
            layers += [nn.Conv1d(prev, c, 3, padding=d, dilation=d), nn.BatchNorm1d(c), nn.GELU(), nn.Dropout(0.2)]
            prev = c
        self.body = nn.Sequential(*layers)
        self.head = nn.Linear(c, n)

    def forward(self, x):
        return self.head(self.body(x.transpose(1, 2)).mean(2))


class Transformer(nn.Module):
    def __init__(self, f, n, d=64, t=30):
        super().__init__()
        self.inp = nn.Linear(f, d)
        self.pos = nn.Parameter(torch.zeros(1, t, d))
        layer = nn.TransformerEncoderLayer(d, 4, 128, 0.2, batch_first=True, norm_first=True)
        self.enc = nn.TransformerEncoder(layer, 2, enable_nested_tensor=False)
        self.head = nn.Linear(d, n)

    def forward(self, x):
        return self.head(self.enc(self.inp(x) + self.pos[:, :x.shape[1]]).mean(1))


MODELS = {"bigru": BiGRU, "tcn": TCN, "transformer": Transformer}
