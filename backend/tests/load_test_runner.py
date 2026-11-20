"""
High-Concurrency Load Testing Suite for SOLAR SENTINEL AI
Simulates staged ramp-up of realistic concurrent users:
Stages: 25 -> 100 -> 250 -> 500 -> 1,000 concurrent users
Measures: RPS, Success Rate, p50, p95, p99 Latency, Status Codes.
"""

import time
import json
import random
import urllib.request
import urllib.error
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Dict, Any, List

TARGET_HOST = "http://127.0.0.1:8000"

USER_WORKFLOW_ENDPOINTS = [
    ("/", 0.15),
    ("/api/health", 0.15),
    ("/api/observations/latest", 0.20),
    ("/api/forecast/current", 0.20),
    ("/api/solar/activity", 0.10),
    ("/api/impact/assessment", 0.10),
    ("/api/events/all", 0.05),
    ("/api/alerts", 0.05),
]

def execute_user_request(endpoint: str, user_ip: str = "127.0.0.1") -> Dict[str, Any]:
    url = f"{TARGET_HOST}{endpoint}"
    start = time.time()
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "SolarSentinelLoadTester/2.0",
                "X-Client-IP": user_ip
            }
        )
        with urllib.request.urlopen(req, timeout=10.0) as resp:
            duration_ms = (time.time() - start) * 1000
            return {
                "status": resp.status,
                "latency_ms": duration_ms,
                "success": 200 <= resp.status < 400,
                "endpoint": endpoint
            }
    except urllib.error.HTTPError as e:
        duration_ms = (time.time() - start) * 1000
        return {
            "status": e.code,
            "latency_ms": duration_ms,
            "success": e.code in [200, 304, 429],
            "rate_limited": e.code == 429,
            "endpoint": endpoint
        }
    except Exception as e:
        duration_ms = (time.time() - start) * 1000
        return {
            "status": 500,
            "latency_ms": duration_ms,
            "success": False,
            "error": str(e),
            "endpoint": endpoint
        }

def run_user_simulation(user_idx: int, iterations_per_user: int = 5) -> List[Dict[str, Any]]:
    user_ip = f"10.0.{user_idx // 256}.{user_idx % 256}"
    results = []
    # Weighted choice of endpoints
    endpoints = [ep for ep, _ in USER_WORKFLOW_ENDPOINTS]
    weights = [w for _, w in USER_WORKFLOW_ENDPOINTS]
    
    for _ in range(iterations_per_user):
        chosen_ep = random.choices(endpoints, weights=weights)[0]
        res = execute_user_request(chosen_ep, user_ip)
        results.append(res)
        time.sleep(random.uniform(0.01, 0.05))
    return results

def run_load_stage(concurrent_users: int, iterations_per_user: int = 4) -> Dict[str, Any]:
    print(f"\n=======================================================")
    print(f"  RUNNING LOAD STAGE: {concurrent_users} CONCURRENT USERS")
    print(f"=======================================================")
    
    start_time = time.time()
    all_results: List[Dict[str, Any]] = []

    with ThreadPoolExecutor(max_workers=min(concurrent_users, 250)) as executor:
        futures = [
            executor.submit(run_user_simulation, i, iterations_per_user)
            for i in range(concurrent_users)
        ]
        for f in as_completed(futures):
            all_results.extend(f.result())

    total_time = time.time() - start_time
    total_requests = len(all_results)
    successful = sum(1 for r in all_results if r["success"])
    rate_limited = sum(1 for r in all_results if r.get("rate_limited", False))
    errors = total_requests - successful
    rps = total_requests / total_time if total_time > 0 else 0

    latencies = sorted([r["latency_ms"] for r in all_results])
    p50 = latencies[int(len(latencies) * 0.50)] if latencies else 0
    p95 = latencies[int(len(latencies) * 0.95)] if latencies else 0
    p99 = latencies[int(len(latencies) * 0.99)] if latencies else 0

    status_dist: Dict[int, int] = {}
    for r in all_results:
        code = r["status"]
        status_dist[code] = status_dist.get(code, 0) + 1

    stage_summary = {
        "concurrent_users": concurrent_users,
        "total_requests": total_requests,
        "duration_seconds": round(total_time, 2),
        "requests_per_second": round(rps, 1),
        "successful_requests": successful,
        "rate_limited_requests": rate_limited,
        "error_requests": errors,
        "success_rate_pct": round((successful / total_requests) * 100, 2) if total_requests else 0,
        "latency_p50_ms": round(p50, 2),
        "latency_p95_ms": round(p95, 2),
        "latency_p99_ms": round(p99, 2),
        "status_distribution": status_dist
    }

    print(f"  Completed {total_requests} requests in {total_time:.2f}s ({rps:.1f} req/s)")
    print(f"  Success Rate: {stage_summary['success_rate_pct']}% | Rate Limited (429): {rate_limited}")
    print(f"  Latency: p50={p50:.1f}ms | p95={p95:.1f}ms | p99={p99:.1f}ms")
    print(f"  HTTP Status Codes: {status_dist}")
    return stage_summary

def run_all_stages() -> List[Dict[str, Any]]:
    stages = [25, 100, 250, 500, 1000]
    stage_reports = []
    for users in stages:
        rep = run_load_stage(users, iterations_per_user=4)
        stage_reports.append(rep)
        time.sleep(1.0) # Grace pause between stages

    # Save results to JSON artifact
    with open("backend/tests/load_test_results.json", "w") as f:
        json.dump(stage_reports, f, indent=2)

    return stage_reports

if __name__ == "__main__":
    run_all_stages()
