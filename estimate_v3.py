#!/usr/bin/env python3
"""SAESTU v3 CLI dengan burst capture & live mode."""
import argparse
import json
import sys
import os
import cv2
import numpy as np
from pathlib import Path

# Import modules
from burst_capture import BurstCapture, compute_sharpness
from aruco_calibration import detect_aruco_ppm
from estimate_contour_v3 import estimate_contour_pca
from estimate_mediapipe_v3 import estimate_mediapipe_corrected
from ensemble_fusion import fuse_methods, aggregate_burst_results

MODEL_FILENAME = "pose_landmarker_full.task"
MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"

def ensure_model():
    """Download model jika belum ada."""
    model_path = Path(__file__).parent / MODEL_FILENAME
    if not model_path.exists():
        import urllib.request
        print(f"Downloading {MODEL_FILENAME}...", file=sys.stderr)
        urllib.request.urlretrieve(MODEL_URL, str(model_path))
    return str(model_path)


def to_serializable(obj):
    """Convert numpy types to Python native types."""
    if isinstance(obj, dict):
        return {k: to_serializable(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [to_serializable(item) for item in obj]
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, (np.bool_, bool)):
        return bool(obj)
    elif isinstance(obj, (np.integer, np.floating)):
        return float(obj)
    return obj


def process_single_frame(img: np.ndarray,
                        method: str,
                        max_dim_cm: float,
                        marker_size_cm: float,
                        model_path: str) -> dict:
    """Process satu frame dengan semua metode."""
    h, w = img.shape[:2]
    
    # Detect ArUco untuk scale calibration
    aruco_ppm, marker_info, aruco_error = detect_aruco_ppm(img, marker_size_cm)
    
    # Determine scale source
    if aruco_ppm:
        ppm = aruco_ppm
        scale_source = "aruco"
    else:
        ppm = max(h, w) / max_dim_cm
        scale_source = "frame_calibration"
    
    # Run methods
    contour_result = estimate_contour_pca(img, ppm, scale_source, marker_info)
    mediapipe_result = estimate_mediapipe_corrected(img, ppm, scale_source, model_path)
    
    # ArUco-calibrated contour
    aruco_result = contour_result.copy()
    if marker_info:
        aruco_result.update({
            "method": "aruco_marker",
            "method_name": "ArUco-calibrated contour",
            "marker_id": marker_info["marker_id"],
            "marker_side_px": round(marker_info["marker_side_px"], 1),
            "marker_size_cm": marker_size_cm,
            "perspective_error": round(marker_info["perspective_error"], 3)
        })
    else:
        aruco_result = {
            "success": False,
            "method": "aruco_marker",
            "error": aruco_error or "Marker tidak terdeteksi"
        }
    
    # Method selection
    if method == "contour_caliper":
        return contour_result
    elif method == "mediapipe":
        return mediapipe_result
    elif method == "aruco_marker":
        return aruco_result
    elif method == "auto":
        return fuse_methods([aruco_result, contour_result, mediapipe_result],
                          scale_source, marker_info)
    
    return {"success": False, "error": f"Unknown method: {method}"}


def live_mode(args):
    """Live webcam mode dengan burst capture."""
    cap = cv2.VideoCapture(args.camera)
    if not cap.isOpened():
        print(json.dumps({"success": False, "error": "Tidak bisa buka kamera"}))
        return 1
    
    # Set resolution
    if args.resolution:
        w, h = map(int, args.resolution.split('x'))
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, w)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, h)
    
    model_path = ensure_model()
    burst_manager = BurstCapture(
        burst_size=args.burst,
        min_sharpness=args.min_sharpness,
        max_motion=args.max_motion,
        min_coverage=args.min_coverage
    )
    
    print("=== SAESTU v3 Live Mode ===")
    print("Tekan SPACE: Burst capture")
    print("Tekan Q: Keluar")
    print()
    
    while True:
        ret, frame = cap.read()
        if not ret:
            continue
        
        # Display preview
        display = frame.copy()
        
        # Overlay info
        sharpness = compute_sharpness(frame)
        cv2.putText(display, f"Sharpness: {sharpness:.0f}", 
                   (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        cv2.putText(display, "SPACE: Capture | Q: Quit",
                   (10, display.shape[0] - 20), cv2.FONT_HERSHEY_SIMPLEX, 
                   0.6, (0, 255, 255), 2)
        
        cv2.imshow("SAESTU v3 Live", display)
        
        key = cv2.waitKey(1) & 0xFF
        
        if key == ord('q') or key == 27:
            break
        
        if key == 32:  # SPACE
            print("Capturing burst...", file=sys.stderr)
            
            # Capture burst
            burst_frames = burst_manager.capture_burst(cap)
            filtered_frames = burst_manager.filter_frames(burst_frames)
            
            if not filtered_frames:
                print(json.dumps({
                    "success": False,
                    "error": "Semua frame blur atau gerakan terlalu besar"
                }))
                continue
            
            # Process each valid frame
            burst_results = []
            for frame, quality in filtered_frames:
                result = process_single_frame(
                    frame, args.method, args.max_dim_cm, 
                    args.marker_size_cm, model_path
                )
                result["frame_quality"] = {
                    "sharpness": round(quality.sharpness, 1),
                    "motion_score": round(quality.motion_score, 2),
                    "coverage": round(quality.body_coverage, 3)
                }
                burst_results.append(result)
            
            # Aggregate results
            aggregated = aggregate_burst_results(burst_results)
            
            # Save annotated images if requested
            if args.output_dir:
                os.makedirs(args.output_dir, exist_ok=True)
                for i, (frame, _) in enumerate(filtered_frames[:3]):
                    path = os.path.join(args.output_dir, f"burst_{i}.jpg")
                    cv2.imwrite(path, frame)
            
            # Final output
            output = {
                "success": aggregated["success"],
                "length_cm": aggregated.get("median_length_cm"),
                "confidence": aggregated.get("confidence"),
                "method": args.method,
                "burst_stats": {
                    "frames_captured": len(burst_frames),
                    "frames_valid": aggregated.get("frames_valid", 0),
                    "jitter_cm": aggregated.get("std_dev_cm", 0.0),
                    "outliers_removed": aggregated.get("outliers_removed", 0)
                }
            }
            if args.verbose:
                output["individual_results"] = burst_results
            
            print(json.dumps(to_serializable(output), indent=2))
    
    cap.release()
    cv2.destroyAllWindows()
    return 0


def resolve_image_path(p: str) -> str:
    """Auto-detect image path with extensions."""
    candidates = [
        p,
        p + ".jpg",
        p + ".png",
        os.path.join("example", p),
        os.path.join("example", p + ".jpg"),
        os.path.join("example", p + ".png"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c
    return p


def batch_mode(args):
    """Batch mode: process one or multiple images."""
    paths = [args.image] if isinstance(args.image, str) else args.image
    model_path = ensure_model()
    results = []

    for raw_path in paths:
        path = resolve_image_path(raw_path)
        img = cv2.imread(path)
        if img is None:
            results.append({"image": raw_path, "success": False, "error": f"Gagal baca gambar '{raw_path}'"})
            continue

        res = process_single_frame(
            img, args.method, args.max_dim_cm,
            args.marker_size_cm, model_path
        )
        res["image"] = path
        results.append(res)

    # Summary by default; verbose shows full contributors
    summary_results = []
    for r in results:
        if not r.get("success"):
            summary_results.append({
                "image": r.get("image"),
                "success": False,
                "error": r.get("error")
            })
            continue

        item = {
            "image": r.get("image"),
            "success": True,
            "length_cm": r.get("length_cm"),
            "confidence": r.get("confidence"),
            "scale_source": r.get("scale_source"),
            "method": r.get("method_name") or r.get("method"),
        }
        if args.verbose:
            item["contributors"] = r.get("contributors")
            item["quality"] = r.get("quality")
            item["weights"] = r.get("weights")
        summary_results.append(item)

    if len(summary_results) == 1:
        print(json.dumps(to_serializable(summary_results[0]), indent=2))
    else:
        print(json.dumps(to_serializable(summary_results), indent=2))
    return 0 if any(r.get("success") for r in results) else 1


def main():
    parser = argparse.ArgumentParser(description="SAESTU v3: Baby length estimator")
    
    # Mode selection
    parser.add_argument("--live", action="store_true", help="Live webcam mode")
    parser.add_argument("--image", nargs="+", help="One or more image paths (batch mode)")
    
    # Method
    parser.add_argument("--method", default="auto", 
                       choices=["auto", "contour_caliper", "mediapipe", "aruco_marker"])
    
    # Calibration
    parser.add_argument("--max-dim-cm", type=float, default=100.0,
                       help="Max frame dimension in cm (for frame-based calibration)")
    parser.add_argument("--marker-size-cm", type=float, default=10.0,
                       help="ArUco marker size in cm")
    
    # Live mode options
    parser.add_argument("--verbose", action="store_true", help="Cetak detail per frame burst")
    parser.add_argument("--camera", type=int, default=0, help="Camera index")
    parser.add_argument("--resolution", default="1920x1080", help="Camera resolution (WxH)")
    parser.add_argument("--burst", type=int, default=9, help="Burst frame count")
    parser.add_argument("--min-sharpness", type=float, default=100.0)
    parser.add_argument("--max-motion", type=float, default=15.0)
    parser.add_argument("--min-coverage", type=float, default=0.10)
    
    # Output
    parser.add_argument("--output-annotated", help="Save annotated image")
    parser.add_argument("--output-dir", help="Save burst frames (live mode)")
    
    args = parser.parse_args()
    
    if args.live:
        return live_mode(args)
    elif args.image:
        return batch_mode(args)
    else:
        parser.error("Harus --live atau --image")


if __name__ == "__main__":
    sys.exit(main())
