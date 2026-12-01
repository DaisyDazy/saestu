#!/usr/bin/env python3
"""MediaPipe dengan angle correction & bbox quality."""
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision

def estimate_mediapipe_corrected(img: np.ndarray, 
                                  ppm: float, 
                                  scale_source: str,
                                  model_path: str) -> dict:
    """MediaPipe dengan koreksi sudut & bbox coverage."""
    h, w = img.shape[:2]
    
    opts = vision.PoseLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=model_path),
        running_mode=vision.RunningMode.IMAGE,
        num_poses=1,
        min_pose_detection_confidence=0.35,
        min_pose_presence_confidence=0.35
    )
    
    with vision.PoseLandmarker.create_from_options(opts) as detector:
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        detected = detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb))
    
    if not detected.pose_landmarks:
        return {"success": False, "method": "mediapipe", "error": "Pose tidak terdeteksi"}
    
    lm = detected.pose_landmarks[0]
    
    def pt(i):
        return np.array([lm[i].x * w, lm[i].y * h], dtype=np.float32)
    
    def visibility(i):
        return float(getattr(lm[i], 'visibility', 1.0))
    
    # Key points
    nose = pt(0)
    left_ear, right_ear = pt(7), pt(8)
    ears = (left_ear + right_ear) / 2
    left_shoulder, right_shoulder = pt(11), pt(12)
    shoulders = (left_shoulder + right_shoulder) / 2
    left_hip, right_hip = pt(23), pt(24)
    hips = (left_hip + right_hip) / 2
    
    # Crown estimation
    up_vector = nose - shoulders
    up_vector /= max(np.linalg.norm(up_vector), 1e-6)
    head_extension = max(np.linalg.norm(nose - ears) * 1.8, 
                        np.linalg.norm(nose - shoulders) * 0.32)
    crown = nose + up_vector * head_extension
    
    # Leg chains
    chains = []
    for knee_idx, ankle_idx, heel_idx in [(25, 27, 29), (26, 28, 30)]:
        knee, ankle, heel = pt(knee_idx), pt(ankle_idx), pt(heel_idx)
        chain_len = (np.linalg.norm(hips - knee) + 
                    np.linalg.norm(knee - ankle) + 
                    np.linalg.norm(ankle - heel))
        chains.append((chain_len, knee, ankle, heel, knee_idx))
    
    max_chain = max(chains, key=lambda x: x[0])
    leg_length, knee, ankle, heel, leg_side_idx = max_chain
    
    # Segmented length
    seg_crown_shoulder = np.linalg.norm(crown - shoulders)
    seg_shoulder_hip = np.linalg.norm(shoulders - hips)
    total_length_px = seg_crown_shoulder + seg_shoulder_hip + leg_length
    
    # === ANGLE CORRECTION ===
    body_axis = heel - crown
    angle_rad = np.arctan2(body_axis[1], body_axis[0])
    angle_deg = float(np.degrees(angle_rad))
    
    if abs(angle_deg - 90) > 15:
        vertical_projection = abs(body_axis[1])
        horizontal_projection = abs(body_axis[0])
        actual_length_px = np.sqrt(vertical_projection**2 + horizontal_projection**2)
        angle_correction_factor = actual_length_px / max(total_length_px, 1.0)
    else:
        angle_correction_factor = 1.0
    
    corrected_length_px = total_length_px * angle_correction_factor
    
    # === BBOX QUALITY CORRECTION ===
    used_landmarks = [0, 11, 12, 23, 24, leg_side_idx, leg_side_idx + 2, leg_side_idx + 4]
    pose_points = np.array([pt(i) for i in used_landmarks])
    x0, y0 = pose_points.min(axis=0)
    x1, y1 = pose_points.max(axis=0)
    
    pose_bbox_area = (x1 - x0) * (y1 - y0)
    coverage = pose_bbox_area / (w * h)
    
    bbox_quality = min(1.0, coverage / 0.12)
    edge_clipped = (x0 < 5 or y0 < 5 or x1 > w - 5 or y1 > h - 5)
    if edge_clipped:
        bbox_quality *= 0.55
    
    # === CONFIDENCE ===
    vis_scores = [visibility(i) for i in used_landmarks]
    base_confidence = float(np.mean(vis_scores))
    final_confidence = base_confidence * bbox_quality
    
    # === INFANT PROPORTION ADJUSTMENT ===
    infant_correction = 1.15
    adjusted_length_px = corrected_length_px * infant_correction
    
    length_cm = adjusted_length_px / ppm
    
    return {
        "success": True,
        "method": "mediapipe",
        "method_name": "MediaPipe + Angle/BBox/Infant correction",
        "length_cm": round(float(length_cm), 1),
        "length_px": round(float(adjusted_length_px), 1),
        "ppm": round(float(ppm), 3),
        "scale_source": scale_source,
        "confidence": round(float(final_confidence), 3),
        "quality": {
            "pose_bbox_px": [int(x0), int(y0), int(x1), int(y1)],
            "coverage": round(float(coverage), 3),
            "angle_deg": round(angle_deg, 1),
            "angle_correction": round(float(angle_correction_factor), 3),
            "infant_correction": infant_correction,
            "edge_clipped": edge_clipped
        },
        "segments_px": {
            "crown_to_shoulder": round(float(seg_crown_shoulder), 1),
            "shoulder_to_hip": round(float(seg_shoulder_hip), 1),
            "leg_length": round(float(leg_length), 1),
            "leg_side": "left" if leg_side_idx == 25 else "right"
        }
    }
