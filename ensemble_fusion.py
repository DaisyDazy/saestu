#!/usr/bin/env python3
"""Smart fusion dengan hierarchical priority & weighted averaging."""
import numpy as np
from typing import List, Dict

def compute_fusion_weight(result: dict, has_aruco_scale: bool) -> float:
    """
    Hitung bobot untuk weighted averaging.
    
    Priority:
    - ArUco calibrated contour: highest
    - Regular contour: medium-high
    - MediaPipe: medium (tapi diboost jika metode lain gagal)
    """
    method = result.get("method", "")
    confidence = result.get("confidence", 0.0)
    
    # Base weight dari confidence
    weight = confidence
    
    # Method-specific multipliers
    if method == "aruco_marker":
        weight *= 2.0  # Highest priority (ground truth scale)
    elif method == "contour_caliper":
        if has_aruco_scale:
            weight *= 1.8  # ArUco-calibrated contour
        else:
            weight *= 1.5  # Frame-calibrated contour
    elif method == "mediapipe":
        weight *= 1.0  # Lowest priority (infant model bias)
    
    # Quality penalties
    quality = result.get("quality", {})
    
    if method == "mediapipe":
        # Penalize jika edge clipped
        if quality.get("edge_clipped", False):
            weight *= 0.6
        
        # Penalize jika coverage terlalu kecil
        coverage = quality.get("coverage", 0.0)
        if coverage < 0.10:
            weight *= 0.5
    
    elif method in ["contour_caliper", "aruco_marker"]:
        # Penalize jika body terpotong
        if not quality.get("body_complete", True):
            weight *= 0.6
        
        # Penalize jika shadow suspected
        if quality.get("shadow_suspected", False):
            weight *= 0.85
    
    return max(weight, 0.01)  # Minimum weight to avoid division by zero


def fuse_methods(results: List[dict], 
                 scale_source: str,
                 marker_info: dict = None) -> dict:
    """
    Smart fusion dengan hierarchical priority.
    
    Strategy:
    1. Jika ArUco marker valid → use ArUco-calibrated contour result
    2. Jika tidak ada ArUco → weighted average dari metode valid
    3. Fallback cascade: contour > mediapipe
    """
    valid_results = [r for r in results if r.get("success", False)]
    
    if not valid_results:
        errors = "; ".join([r.get("error", "unknown") for r in results])
        return {
            "success": False,
            "method": "auto",
            "error": f"Semua metode gagal: {errors}"
        }
    
    # === STRATEGY 1: ArUco Priority ===
    aruco_result = next((r for r in valid_results if r["method"] == "aruco_marker"), None)
    
    if aruco_result and marker_info:
        # ArUco marker detected → use as ground truth
        result = aruco_result.copy()
        result["method"] = "auto"
        result["method_name"] = "Auto (ArUco ground-truth priority)"
        result["fusion_strategy"] = "aruco_priority"
        result["contributors"] = valid_results
        return result
    
    # === STRATEGY 2: Weighted Average ===
    has_aruco_scale = (scale_source == "aruco")
    
    weights = []
    lengths = []
    
    for r in valid_results:
        w = compute_fusion_weight(r, has_aruco_scale)
        weights.append(w)
        lengths.append(r["length_cm"])
    
    weights = np.array(weights)
    lengths = np.array(lengths)
    
    # Normalize weights
    weights /= weights.sum()
    
    # Weighted average
    fused_length = float(np.average(lengths, weights=weights))
    fused_confidence = float(np.average([r["confidence"] for r in valid_results], weights=weights))
    fused_ppm = float(np.average([r["ppm"] for r in valid_results], weights=weights))
    
    # Dominant method (highest weight)
    dominant_idx = np.argmax(weights)
    dominant_method = valid_results[dominant_idx]["method"]
    
    return {
        "success": True,
        "method": "auto",
        "method_name": f"Auto weighted fusion (dominant: {dominant_method})",
        "length_cm": round(fused_length, 1),
        "confidence": round(fused_confidence, 3),
        "ppm": round(fused_ppm, 3),
        "scale_source": scale_source,
        "fusion_strategy": "weighted_average",
        "weights": {
            valid_results[i]["method"]: round(float(weights[i]), 3) 
            for i in range(len(valid_results))
        },
        "contributors": valid_results
    }


def aggregate_burst_results(burst_results: List[dict]) -> dict:
    """
    Aggregate measurements across burst frames.
    
    Returns:
        {
            "median_length_cm": float,
            "mean_length_cm": float,
            "std_dev_cm": float (jitter),
            "confidence": float,
            "frames_valid": int,
            "frames_total": int
        }
    """
    valid = [r for r in burst_results if r.get("success", False)]
    
    if not valid:
        return {
            "success": False,
            "error": "Tidak ada frame burst yang valid"
        }
    
    lengths = np.array([r["length_cm"] for r in valid])
    confidences = np.array([r["confidence"] for r in valid])
    
    # Outlier removal: IQR method
    q1, q3 = np.percentile(lengths, [25, 75])
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr
    
    inliers = lengths[(lengths >= lower_bound) & (lengths <= upper_bound)]
    inlier_confidences = confidences[(lengths >= lower_bound) & (lengths <= upper_bound)]
    
    if len(inliers) == 0:
        inliers = lengths
        inlier_confidences = confidences
    
    return {
        "success": True,
        "median_length_cm": round(float(np.median(inliers)), 1),
        "mean_length_cm": round(float(np.mean(inliers)), 1),
        "std_dev_cm": round(float(np.std(inliers)), 2),
        "confidence": round(float(np.mean(inlier_confidences)), 3),
        "frames_valid": len(inliers),
        "frames_total": len(burst_results),
        "outliers_removed": len(lengths) - len(inliers)
    }
