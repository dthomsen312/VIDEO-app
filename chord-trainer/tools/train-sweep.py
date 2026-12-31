"""Grows the decision trees in sweep-trees.js. Needs numpy and scikit-learn 1.5 or later.

    python3 tools/train-sweep.py sweep-trees.js features/*.f32

The .f32 files come from tools/sweep-features.js. First every player is left out in
turn, to see how it does on someone it has never heard, then the trees are grown on all of them.
"""
import json, sys, warnings
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
warnings.filterwarnings("ignore")
rng = np.random.default_rng(1)

X, y, who = [], [], []
for name in sys.argv[2:]:
    j = json.load(open(name[:-4] + ".json"))
    X.append(np.fromfile(name, dtype=np.float32).reshape(-1, j["w"]))
    y += [r[0] for r in j["rows"]]; who += [r[1] for r in j["rows"]]
X, y, who = np.concatenate(X), np.array(y), np.array(who)
BANDS, FIRST, TIMES = 26, X.shape[1] - 12 * 52, 12


def other_room(X):
    """The same strums through another microphone in another room: a random tilt of the tone."""
    X, n, b = X.copy(), len(X), np.arange(BANDS) / 25 * 2 - 1
    tilt = rng.normal(0, 1.2, n)[:, None] * b + rng.normal(0, 0.9, n)[:, None] * (b ** 2 - 0.33) + rng.normal(0, 0.35, (n, BANDS))
    for t in range(TIMES):
        X[:, FIRST + (t * BANDS + np.arange(BANDS)) * 2] += tilt
    return X


def grow(pick):
    real = pick & (who != "made")
    return HistGradientBoostingClassifier(max_iter=140, learning_rate=0.08, max_leaf_nodes=12, l2_regularization=8, min_samples_leaf=25, max_features=0.3, random_state=0).fit(
        np.concatenate([X[pick], other_room(X[real])]), np.concatenate([y[pick], y[real]]))


for player in sorted(set(who) - {"made"}):
    out = who == player
    p = grow(~out).predict_proba(X[out])[:, 1]
    belief = np.where(y[out] == 1, p, 1 - p)
    print(f"player {player}, never heard: {out.sum()} strums, right {np.mean(belief > 0.5):.1%}, ticked {np.mean(belief > 0.7):.1%}, wrongly questioned {np.mean(belief < 0.15):.1%}")

m = grow(np.ones(len(y), bool))
trees = [[[-1, round(float(n["value"]), 4)] if n["is_leaf"] else [int(n["feature_idx"]), float(f"{n['num_threshold']:.4g}"), int(n["left"]), int(n["right"]), int(n["missing_go_to_left"])] for n in t.nodes] for (t,) in m._predictors]
with open(sys.argv[1], "w") as f:
    f.write("// Grown by tools/train-sweep.py on real acoustic strumming (GuitarSet, CC BY 4.0) and on strums built from single notes. See sweep.js.\nglobalThis.SweepTrees = " + json.dumps({"start": round(float(m._baseline_prediction.ravel()[0]), 4), "trees": trees}, separators=(",", ":")) + ";\n")
