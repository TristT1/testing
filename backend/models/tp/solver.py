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
# Advanced VAM+MODI Algorithm (from Transport branch)
# -----------------------------

from typing import Set
import math as _math

EPS = 1e-9

def deep_copy(m): return [row[:] for row in m]

def vam_initial_advanced(costs, supply, demand, dummy_cost: float = 0.0, log: bool = True):
    """Advanced VAM initial solution with basis tracking for MODI optimization.
    Returns (alloc, basis, steps, meta). basis is set[(i,j)]."""
    C, sup, dem, meta = _pad_to_balance(costs, supply, demand, dummy_cost)
    m, n = len(C), len(C[0])
    alloc = [[0.0]*n for _ in range(m)]
    active_rows, active_cols = [True]*m, [True]*n
    steps: List[Dict[str, Any]] = []
    basis: Set[Tuple[int, int]] = set()
    sup, dem = sup[:], dem[:]

    def _two_smallest_advanced(arr: List[float]) -> Tuple[float, float]:
        a = sorted(arr)
        if len(a) == 1: return a[0], a[0]
        return a[0], a[1]

    while True:
        if all(s <= EPS for s in sup) and all(d <= EPS for d in dem): break

        row_pen = [-1.0]*m
        for i in range(m):
            if not active_rows[i]: continue
            cand = [C[i][j] for j in range(n) if active_cols[j] and dem[j] > EPS]
            if cand:
                a, b = _two_smallest_advanced(cand)
                row_pen[i] = b - a

        col_pen = [-1.0]*n
        for j in range(n):
            if not active_cols[j]: continue
            cand = [C[i][j] for i in range(m) if active_rows[i] and sup[i] > EPS]
            if cand:
                a, b = _two_smallest_advanced(cand)
                col_pen[j] = b - a

        best_is_row, best_idx, best_pen = True, -1, -1.0
        for i, p in enumerate(row_pen):
            if p > best_pen: best_pen, best_idx, best_is_row = p, i, True
        for j, p in enumerate(col_pen):
            if p > best_pen: best_pen, best_idx, best_is_row = p, j, False
        if best_pen < 0: break

        if best_is_row:
            i = best_idx
            js = [j for j in range(n) if active_cols[j] and dem[j] > EPS]
            j = min(js, key=lambda jj: C[i][jj])
        else:
            j = best_idx
            is_ = [i for i in range(m) if active_rows[i] and sup[i] > EPS]
            i = min(is_, key=lambda ii: C[ii][j])

        x = min(sup[i], dem[j])
        alloc[i][j] += x
        if x > EPS: basis.add((i, j))
        sup[i] -= x; dem[j] -= x

        if log:
            steps.append({
                "phase": "VAM_ADVANCED", "chosen": (i, j), "assign": x,
                "row_penalties": row_pen, "col_penalties": col_pen,
                "remaining_supply": sup[:], "remaining_demand": dem[:]
            })

        row_empty, col_empty = sup[i] <= EPS, dem[j] <= EPS
        if row_empty: active_rows[i] = False
        if col_empty: active_cols[j] = False

        # Handle degeneracy for basis
        if row_empty and col_empty:
            cand_js = [jj for jj in range(n) if active_cols[jj] and jj != j]
            if cand_js:
                jj = min(cand_js, key=lambda t: C[i][t]); basis.add((i, jj))
            else:
                cand_is = [ii for ii in range(m) if active_rows[ii] and ii != i]
                if cand_is:
                    ii = min(cand_is, key=lambda t: C[t][j]); basis.add((ii, j))

    # Ensure basis has exactly m+n-1 elements
    need = (m + n - 1) - len(basis)
    if need > 0:
        used = set(basis)
        for i in range(m):
            for j in range(n):
                if need == 0: break
                if (i, j) in used: continue
                basis.add((i, j)); need -= 1
            if need == 0: break
    return alloc, basis, steps, meta

def _potentials(costs, basis: Set[Tuple[int, int]]):
    """Calculate u and v potentials from basis."""
    m, n = len(costs), len(costs[0])
    u = [None] * m; v = [None] * n
    remaining = set(basis)
    while remaining:
        # Initialize if needed
        if all(x is None for x in u + v):
            u[next(iter(remaining))[0]] = 0.0
        changed = False
        for (i, j) in list(remaining):
            if u[i] is not None and v[j] is None:
                v[j] = costs[i][j] - u[i]; changed = True; remaining.discard((i, j))
            elif v[j] is not None and u[i] is None:
                u[i] = costs[i][j] - v[j]; changed = True; remaining.discard((i, j))
            elif u[i] is not None and v[j] is not None:
                remaining.discard((i, j))
        if not changed and remaining:
            any_i = list(remaining)[0][0]
            if u[any_i] is None: u[any_i] = 0.0
    return u, v

def _reduced_costs(costs, basis, u, v):
    """Calculate reduced costs matrix."""
    m, n = len(costs), len(costs[0])
    rc = [[0.0]*n for _ in range(m)]
    for i in range(m):
        for j in range(n):
            if (i, j) in basis: rc[i][j] = 0.0
            else:
                ui = 0.0 if u[i] is None else u[i]
                vj = 0.0 if v[j] is None else v[j]
                rc[i][j] = costs[i][j] - (ui + vj)
    return rc

def _build_maps(basis: Set[Tuple[int, int]], m: int, n: int):
    """Build adjacency maps for cycle detection."""
    rows = {i: set() for i in range(m)}; cols = {j: set() for j in range(n)}
    for (i, j) in basis:
        rows[i].add(j); cols[j].add(i)
    return rows, cols

def _find_cycle(basis: Set[Tuple[int, int]], start: Tuple[int, int], m: int, n: int):
    """Find the unique cycle created by adding start to basis."""
    rows, cols = _build_maps(basis | {start}, m, n)
    si, sj = start
    def dfs(cell, path, used, horiz: bool):
        i, j = cell
        if horiz:
            for j2 in rows[i]:
                if j2 == j: continue
                nxt = (i, j2)
                if nxt == start and len(path) >= 3: return path[:]
                if nxt in used: continue
                used.add(nxt); path.append(nxt)
                res = dfs(nxt, path, used, not horiz)
                if res is not None: return res
                path.pop(); used.remove(nxt)
        else:
            for i2 in cols[j]:
                if i2 == i: continue
                nxt = (i2, j)
                if nxt in used: continue
                used.add(nxt); path.append(nxt)
                res = dfs(nxt, path, used, not horiz)
                if res is not None: return res
                path.pop(); used.remove(nxt)
        return None
    used = set([(si, sj)])
    for j2 in rows[si]:
        if j2 == sj: continue
        path = [(si, j2)]; used2 = set(used); used2.add((si, j2))
        res = dfs((si, j2), path, used2, horiz=False)
        if res is not None:
            last_i, last_j = res[-1]
            if last_j == sj and (last_i, sj) in basis:
                return [(si, sj)] + res
    return None

def _apply_cycle(alloc, basis: Set[Tuple[int, int]], cycle: List[Tuple[int, int]]):
    """Apply cycle to improve solution."""
    minus_cells = [cycle[k] for k in range(1, len(cycle), 2)]
    theta = min(alloc[i][j] for (i, j) in minus_cells)
    for idx, (i, j) in enumerate(cycle):
        if idx % 2 == 0: alloc[i][j] += theta
        else: alloc[i][j] -= theta
    basis.add(cycle[0])
    for (i, j) in minus_cells:
        if alloc[i][j] <= EPS:
            alloc[i][j] = 0.0
            if (i, j) in basis:
                basis.remove((i, j))
                break
    return basis, theta

def modi_improve(costs, alloc, basis: Set[Tuple[int, int]], max_iter: int = 10000, log: bool = True):
    """MODI method for optimizing transportation solution."""
    m, n = len(costs), len(costs[0])
    steps = []
    for iteration in range(max_iter):
        u, v = _potentials(costs, basis)
        rc = _reduced_costs(costs, basis, u, v)
        best = (0.0, -1, -1)
        for i in range(m):
            for j in range(n):
                if (i, j) in basis: continue
                if rc[i][j] < best[0]:
                    best = (rc[i][j], i, j)
        if best[1] == -1:
            if log: steps.append({"phase": "MODI", "status": "optimal", "iteration": iteration, "u": u, "v": v})
            break
        _delta, pi, pj = best
        cycle = _find_cycle(basis, (pi, pj), m, n)
        if cycle is None:
            basis.add((pi, pj))
            if log: steps.append({"phase": "MODI", "status": "no-cycle-added-eps", "entering": (pi, pj), "delta": _delta})
            continue
        if len(cycle) % 2 == 0:
            cycle = cycle[:-1]
        before = total_cost(costs, alloc)
        basis, theta = _apply_cycle(alloc, basis, cycle)
        after = total_cost(costs, alloc)
        if log:
            steps.append({"phase": "MODI", "iteration": iteration, "entering": (pi, pj), "delta": _delta, "theta": theta,
                          "cycle": cycle, "u": u, "v": v, "cost_before": before, "cost_after": after})
    return alloc, basis, steps

def solve_vam_modi(costs: List[List[float]], supply: List[float], demand: List[float], 
                   dummy_cost: float = 0.0, log: bool = True) -> Dict[str, Any]:
    """Solve transportation problem using VAM+MODI algorithm."""
    C, sup, dem, meta = _pad_to_balance(costs, supply, demand, dummy_cost)
    alloc0, basis0, steps_vam, _ = vam_initial_advanced(C, sup, dem, dummy_cost, log)
    alloc_opt, basis_opt, steps_modi = modi_improve(C, alloc0, basis0, log=log)
    return {
        "method": "vam+modi",
        "balanced_costs": C,
        "allocations": alloc_opt,
        "total_cost": total_cost(C, alloc_opt),
        "steps": steps_vam + steps_modi,
        "notes": meta,
        "basis_final": list(basis_opt)
    }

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

    method: 'nw' | 'lc' | 'vam' | 'vam+modi' | 'lp'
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
    elif method == "vam+modi":
        # Use the advanced VAM+MODI algorithm
        result = solve_vam_modi(costs, supply, demand, log=log)
        return result  # Return directly as it's already in the correct format
    elif method == "lp":
        alloc = solve_lp(costs, supply, demand)
    else:
        raise ValueError("Unknown method. Use 'nw', 'lc', 'vam', 'vam+modi', or 'lp'.")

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

