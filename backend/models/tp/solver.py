"""
Transportation Problem — Educational Module
===========================================

What this module provides
-------------------------
- Canonical LP model for the balanced Transportation Problem (min. cost shipping).
- Auto-balancing for unbalanced instances via dummy row/column (configurable cost).
- Three classic initial solution constructors:
    * Northwest Corner (NW)
    * Least Cost (LC)
    * Vogel's Approximation Method (VAM)
- Optional exact LP solver via SciPy HiGHS for ground truth.
- Simple JSON-friendly I/O for a web API.
- Optional step logging for classroom/UX replay.

Data shapes
-----------
- costs:  List[List[float]] size m x n
- supply: List[float] length m
- demand: List[float] length n
- allocations: List[List[float]] size m x n
"""

from typing import List, Tuple, Dict, Any
import math

# -----------------------------
# Utilities
# -----------------------------

def deep_copy_matrix(mat: List[List[float]]) -> List[List[float]]:
    return [row[:] for row in mat]

def total_cost(costs: List[List[float]], alloc: List[List[float]]) -> float:
    m, n = len(costs), len(costs[0])
    s = 0.0
    for i in range(m):
        for j in range(n):
            s += costs[i][j] * alloc[i][j]
    return s

def _pad_to_balance(
    costs: List[List[float]],
    supply: List[float],
    demand: List[float],
    dummy_cost: float = 0.0
) -> Tuple[List[List[float]], List[float], List[float], Dict[str, Any]]:
    """Ensure sum(supply) == sum(demand) by adding a dummy row or column."""
    S = sum(supply)
    D = sum(demand)
    meta = {"added_dummy_row": False, "added_dummy_col": False, "dummy_cost": dummy_cost}
    m, n = len(costs), len(costs[0])

    if abs(S - D) < 1e-9:
        return deep_copy_matrix(costs), supply[:], demand[:], meta

    if S < D:
        # Need extra supply -> add dummy row
        add = D - S
        meta["added_dummy_row"] = True
        new_row = [dummy_cost for _ in range(n)]
        costs2 = deep_copy_matrix(costs) + [new_row]
        supply2 = supply[:] + [add]
        demand2 = demand[:]
        return costs2, supply2, demand2, meta
    else:
        # Need extra demand -> add dummy column
        add = S - D
        meta["added_dummy_col"] = True
        costs2 = deep_copy_matrix(costs)
        for r in costs2:
            r.append(dummy_cost)
        supply2 = supply[:]
        demand2 = demand[:] + [add]
        return costs2, supply2, demand2, meta

def balance_problem(costs: List[List[float]], supply: List[float], demand: List[float], dummy_cost: float = 0.0):
    return _pad_to_balance(costs, supply, demand, dummy_cost)

# -----------------------------
# Heuristic initial solutions
# -----------------------------

def northwest_corner(costs: List[List[float]], supply: List[float], demand: List[float], log: bool = False) -> Tuple[List[List[float]], List[Dict[str, Any]]]:
    costs2, sup, dem, _meta = _pad_to_balance(costs, supply, demand)
    m, n = len(costs2), len(costs2[0])
    alloc = [[0.0 for _ in range(n)] for _ in range(m)]
    i = 0
    j = 0
    steps: List[Dict[str, Any]] = []

    sup = sup[:]
    dem = dem[:]

    while i < m and j < n:
        x = min(sup[i], dem[j])
        alloc[i][j] = x
        sup[i] -= x
        dem[j] -= x
        if log:
            steps.append({"method": "NW", "cell": (i, j), "assign": x, "remaining_supply": sup[:], "remaining_demand": dem[:]})
        if abs(sup[i]) < 1e-9 and abs(dem[j]) < 1e-9:
            # Degeneracy: both exhausted. Conventional tie-break: move right first.
            j += 1
        elif abs(sup[i]) < 1e-9:
            i += 1
        else:
            j += 1
    return alloc, steps

def _argmin_cost_open_cells(costs: List[List[float]], open_rows: List[bool], open_cols: List[bool]) -> Tuple[int, int]:
    m, n = len(costs), len(costs[0])
    best = (math.inf, -1, -1)
    for i in range(m):
        if not open_rows[i]:
            continue
        for j in range(n):
            if not open_cols[j]:
                continue
            c = costs[i][j]
            if c < best[0]:
                best = (c, i, j)
    return best[1], best[2]

def least_cost(costs: List[List[float]], supply: List[float], demand: List[float], log: bool = False) -> Tuple[List[List[float]], List[Dict[str, Any]]]:
    costs2, sup, dem, _meta = _pad_to_balance(costs, supply, demand)
    m, n = len(costs2), len(costs2[0])
    alloc = [[0.0 for _ in range(n)] for _ in range(m)]
    steps: List[Dict[str, Any]] = []

    open_rows = [True] * m
    open_cols = [True] * n
    sup = sup[:]
    dem = dem[:]
    remaining_rows = m
    remaining_cols = n

    while remaining_rows > 0 and remaining_cols > 0:
        i, j = _argmin_cost_open_cells(costs2, open_rows, open_cols)
        x = min(sup[i], dem[j])
        alloc[i][j] += x
        sup[i] -= x
        dem[j] -= x
        if log:
            steps.append({"method": "LC", "cell": (i, j), "assign": x, "remaining_supply": sup[:], "remaining_demand": dem[:]})
        if abs(sup[i]) < 1e-9 and open_rows[i]:
            open_rows[i] = False
            remaining_rows -= 1
        if abs(dem[j]) < 1e-9 and open_cols[j]:
            open_cols[j] = False
            remaining_cols -= 1
    return alloc, steps

def _two_smallest(arr: List[float]) -> Tuple[float, float]:
    a = sorted(arr)
    if len(a) == 1:
        return a[0], a[0]
    return a[0], a[1]

def vogel_approximation(costs: List[List[float]], supply: List[float], demand: List[float], log: bool = False) -> Tuple[List[List[float]], List[Dict[str, Any]]]:
    costs2, sup, dem, _meta = _pad_to_balance(costs, supply, demand)
    m, n = len(costs2), len(costs2[0])
    alloc = [[0.0 for _ in range(n)] for _ in range(m)]

    active_rows = [True] * m
    active_cols = [True] * n
    steps: List[Dict[str, Any]] = []
    sup = sup[:]
    dem = dem[:]

    while True:
        # Stop if all satisfied
        if all(abs(s) < 1e-9 for s in sup) and all(abs(d) < 1e-9 for d in dem):
            break

        # Row penalties
        row_pen = [None] * m
        for i in range(m):
            if not active_rows[i]:
                row_pen[i] = -1
                continue
            candidates = [costs2[i][j] for j in range(n) if active_cols[j] and dem[j] > 1e-9]
            if len(candidates) == 0:
                row_pen[i] = -1
                continue
            a, b = _two_smallest(candidates)
            row_pen[i] = b - a

        # Column penalties
        col_pen = [None] * n
        for j in range(n):
            if not active_cols[j]:
                col_pen[j] = -1
                continue
            candidates = [costs2[i][j] for i in range(m) if active_rows[i] and sup[i] > 1e-9]
            if len(candidates) == 0:
                col_pen[j] = -1
                continue
            a, b = _two_smallest(candidates)
            col_pen[j] = b - a

        # Choose the largest penalty
        best_is_row = True
        best_idx = -1
        best_pen = -1
        for i, p in enumerate(row_pen):
            if p is not None and p > best_pen:
                best_pen = p
                best_idx = i
                best_is_row = True
        for j, p in enumerate(col_pen):
            if p is not None and p > best_pen:
                best_pen = p
                best_idx = j
                best_is_row = False

        if best_pen < 0:
            break  # should not happen if balanced

        if best_is_row:
            i = best_idx
            candidate_js = [j for j in range(n) if active_cols[j] and dem[j] > 1e-9]
            j = min(candidate_js, key=lambda jj: costs2[i][jj])
        else:
            j = best_idx
            candidate_is = [i for i in range(m) if active_rows[i] and sup[i] > 1e-9]
            i = min(candidate_is, key=lambda ii: costs2[ii][j])

        x = min(sup[i], dem[j])
        alloc[i][j] += x
        sup[i] -= x
        dem[j] -= x

        if log:
            steps.append({
                "method": "VAM",
                "row_penalties": row_pen,
                "col_penalties": col_pen,
                "chosen": (i, j),
                "assign": x,
                "remaining_supply": sup[:],
                "remaining_demand": dem[:],
            })

        if abs(sup[i]) < 1e-9:
            active_rows[i] = False
        if abs(dem[j]) < 1e-9:
            active_cols[j] = False

    return alloc, steps

# -----------------------------
# Exact LP (via SciPy HiGHS) — optional
# -----------------------------

def solve_lp(costs: List[List[float]], supply: List[float], demand: List[float]) -> List[List[float]]:
    """Solve exactly using linear programming; returns optimal allocation matrix.
    Requires SciPy. If not available, raises ImportError.
    """
    try:
        from scipy.optimize import linprog
    except Exception as e:
        raise ImportError("SciPy is required for solve_lp; please install scipy.") from e

    costs2, sup, dem, _meta = _pad_to_balance(costs, supply, demand)
    m, n = len(costs2), len(costs2[0])

    c = [costs2[i][j] for i in range(m) for j in range(n)]

    # Equality constraints: row sums == supply, col sums == demand
    A_eq = []
    b_eq = []

    # Rows
    for i in range(m):
        row = [0.0] * (m * n)
        for j in range(n):
            row[i * n + j] = 1.0
        A_eq.append(row)
        b_eq.append(sup[i])

    # Columns
    for j in range(n):
        col = [0.0] * (m * n)
        for i in range(m):
            col[i * n + j] = 1.0
        A_eq.append(col)
        b_eq.append(dem[j])

    bounds = [(0, None) for _ in range(m * n)]

    res = linprog(c, A_eq=A_eq, b_eq=b_eq, bounds=bounds, method="highs")
    if res.status != 0:
        raise RuntimeError(f"LP failed: status={res.status}, message={res.message}")

    x = res.x
    alloc = [[0.0 for _ in range(n)] for _ in range(m)]
    for i in range(m):
        for j in range(n):
            alloc[i][j] = x[i * n + j]
    return alloc

# -----------------------------
# High-level solver wrapper
# -----------------------------

def solve_transport(
    costs: List[List[float]],
    supply: List[float],
    demand: List[float],
    method: str = "vam",
    use_lp_if_available: bool = True,
    log: bool = False
) -> Dict[str, Any]:
    """Construct a solution for the Transportation Problem.

    method: 'nw' | 'lc' | 'vam' | 'lp'
    use_lp_if_available: if True and method != 'lp', also compute LP optimal cost for comparison.
    """
    method = method.lower()
    steps: List[Dict[str, Any]] = []

    if method == "nw":
        alloc, steps = northwest_corner(costs, supply, demand, log=log)
    elif method == "lc":
        alloc, steps = least_cost(costs, supply, demand, log=log)
    elif method == "vam":
        alloc, steps = vogel_approximation(costs, supply, demand, log=log)
    elif method == "lp":
        alloc = solve_lp(costs, supply, demand)
    else:
        raise ValueError("Unknown method. Use 'nw', 'lc', 'vam', or 'lp'.")

    result: Dict[str, Any] = {
        "method": method,
        "allocations": alloc,
        "total_cost": total_cost(costs, alloc),
        "steps": steps if log else [],
    }

    if use_lp_if_available and method != "lp":
        try:
            opt_alloc = solve_lp(costs, supply, demand)
            result["lp_optimal_cost"] = total_cost(costs, opt_alloc)
            result["lp_optimal_allocations"] = opt_alloc
        except Exception:
            # SciPy not available; skip ground truth
            pass

    return result

# -----------------------------
# Example run
# -----------------------------
if __name__ == "__main__":
    costs = [
        [2, 3, 1, 4],
        [3, 2, 5, 1],
        [4, 3, 2, 2],
    ]
    supply = [20, 30, 25]
    demand = [10, 25, 15, 25]

    print("Vogel (with logs):")
    out = solve_transport(costs, supply, demand, method="vam", use_lp_if_available=True, log=True)
    print("Total (VAM):", out["total_cost"])
    if "lp_optimal_cost" in out:
        print("Optimal (LP):", out["lp_optimal_cost"])
    print("Allocations (VAM):")
    for row in out["allocations"]:
        print(row)

    print("\nNorthwest:")
    out2 = solve_transport(costs, supply, demand, method="nw", use_lp_if_available=False, log=False)
    print("Total (NW):", out2["total_cost"])
    print("Allocations (NW):")
    for row in out2["allocations"]:
        print(row)
