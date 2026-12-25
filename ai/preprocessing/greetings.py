"""Features for the Greetings-9 models: upper-body pose + both hands, shoulder-normalised."""
import numpy as np

POSE_KEEP = [0, 11, 12, 13, 14, 15, 16]
ASPECT = 16 / 9  # INCLUDE videos are 1920x1080


def split_points(clip: np.ndarray) -> np.ndarray:
    """[T,150] -> [T,49,2]: 7 pose points, 21 left hand, 21 right hand. Missing points are NaN."""
    p = clip.reshape(len(clip), 75, 2).astype(np.float32).copy()
    p[(p == 0).all(-1)] = np.nan
    return p[:, POSE_KEEP + list(range(33, 75))]


def normalise(points: np.ndarray, aspect: float = ASPECT) -> np.ndarray:
    p = points.copy()
    p[..., 0] *= aspect
    l, r = p[:, 1], p[:, 2]
    centre = np.nanmedian((l + r) / 2, axis=0)
    scale = np.nanmedian(np.linalg.norm(l - r, axis=-1))
    if not np.isfinite(centre).all() or not np.isfinite(scale) or scale < 1e-6:
        centre, scale = np.zeros(2), 1.0
    return (p - centre) / scale


def features(points: np.ndarray) -> np.ndarray:
    """Normalised [T,49,2] -> [T,280]: position, velocity, wrist-relative hand shape."""
    pos = np.nan_to_num(points)
    vel = np.zeros_like(pos)
    both = ~np.isnan(points[1:]) & ~np.isnan(points[:-1])
    vel[1:] = np.where(both, pos[1:] - pos[:-1], 0)
    shapes = []
    for start in (7, 28):
        hand = points[:, start:start + 21]
        shapes.append(np.nan_to_num((hand - hand[:, :1]) * 3.0))
    t = len(points)
    out = np.concatenate([pos.reshape(t, -1), vel.reshape(t, -1) * 4] +
                         [s.reshape(t, -1) for s in shapes], axis=1)
    return np.clip(out, -10, 10).astype(np.float32)


def augment(points: np.ndarray, rng: np.random.Generator) -> np.ndarray:
    """Label-preserving jitter: small rotation/scale/shift, speed change, noise, lost hand frames."""
    t = len(points)
    angle = rng.uniform(-0.15, 0.15)
    rot = np.array([[np.cos(angle), -np.sin(angle)], [np.sin(angle), np.cos(angle)]])
    p = points @ rot.T * rng.uniform(0.85, 1.15) + rng.normal(0, 0.08, 2)
    speed = rng.uniform(0.85, 1.2)
    idx = np.clip(np.arange(t) * speed + rng.uniform(-3, 3), 0, t - 1).round().astype(int)
    p = p[idx] + rng.normal(0, 0.01, p.shape)
    for start in (7, 28):
        p[rng.random(t) < 0.08, start:start + 21] = np.nan
    return p.astype(np.float32)
