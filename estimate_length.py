#!/usr/bin/env python3
"""
Saestu Multi-Method Baby Length (Height) Estimator - v3
Supports 4 comparative methods for academic research & clinical validation:
  1. mediapipe       : Deep Learning Pose Landmarker with angle/infant corrections
  2. contour_caliper : Multi-channel (HSV+LAB+GrabCut) silhouette segmentation
  3. aruco_marker    : ArUco fiducial marker with metric scale calibration
  4. auto            : Smart weighted fusion of all methods
"""

import sys
import os
import json
import argparse
import urllib.request
import numpy as np

MODEL_FILENAME = "pose_landmarker_full.task"
MODEL_URL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task"


def ensure_model_file():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(script_dir, MODEL_FILENAME)
    if not os.path.exists(model_path):
        try:
            print(f"Downloading {MODEL_FILENAME}...", file=sys.stderr)
            urllib.request.urlretrieve(MODEL_URL, model_path)
        except Exception as e:
            return None, f"Failed to download model: {e}"
    return model_path, None


def draw_caliper_lines(annotated, pt_top, pt_bottom, pt_center, angle_deg, color=(0, 255, 255), bar_len=60):
    """Menggambar garis pengukur (digital caliper) dengan bilah penahan di kepala dan kaki."""
    cv2 = sys.modules.get("cv2")
    cv2.line(annotated, (int(pt_top[0]), int(pt_top[1])), (int(pt_bottom[0]), int(pt_bottom[1])), color, 3)

    # Vektor tegak lurus buat bilah caliper
    rad = np.radians(angle_deg + 90)
    dx = np.cos(rad) * (bar_len / 2.0)
    dy = np.sin(rad) * (bar_len / 2.0)

    # Bilah atas (Kepala)
    t1 = (int(pt_top[0] - dx), int(pt_top[1] - dy))
    t2 = (int(pt_top[0] + dx), int(pt_top[1] + dy))
    cv2.line(annotated, t1, t2, (255, 0, 255), 4)
    cv2.circle(annotated, (int(pt_top[0]), int(pt_top[1])), 6, (255, 0, 255), -1)

    # Bilah bawah (Tumit)
    b1 = (int(pt_bottom[0] - dx), int(pt_bottom[1] - dy))
    b2 = (int(pt_bottom[0] + dx), int(pt_bottom[1] + dy))
    cv2.line(annotated, b1, b2, (0, 165, 255), 4)
    cv2.circle(annotated, (int(pt_bottom[0]), int(pt_bottom[1])), 6, (0, 165, 255), -1)


# ==============================================================================
# ArUco Detection Helper
# ==============================================================================
def detect_aruco_ppm(img, marker_size_cm=10.0, max_perspective_error=0.35):
    """
    Deteksi ArUco marker dan ekstraksi pixels-per-cm.
    Returns: (ppm, marker_info_dict, error_message)
    """
    cv2 = sys.modules.get("cv2")
    if not hasattr(cv2, 'aruco'):
        return None, None, "OpenCV ArUco tidak tersedia"
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Try multiple dictionaries
    dictionaries = [
        cv2.aruco.DICT_4X4_50,
        cv2.aruco.DICT_5X5_50,
        cv2.aruco.DICT_6X6_50,
        cv2.aruco.DICT_ARUCO_ORIGINAL
    ]
    
    corners = None
    ids = None
    
    for dict_id in dictionaries:
        dictionary = cv2.aruco.getPredefinedDictionary(dict_id)
        
        if hasattr(cv2.aruco, 'ArucoDetector'):
            params = cv2.aruco.DetectorParameters()
            detector = cv2.aruco.ArucoDetector(dictionary, params)
            corners, ids, _ = detector.detectMarkers(gray)
        else:
            corners, ids, _ = cv2.aruco.detectMarkers(gray, dictionary)
        
        if ids is not None and len(ids) > 0:
            break
    
    if ids is None or len(ids) == 0:
        return None, None, "Marker ArUco tidak terdeteksi"
    
    # Ambil marker pertama
    marker_corners = corners[0][0].astype(np.float32)
    marker_id = int(ids.flat[0])
    
    # Hitung mean side length
    sides = []
    for i in range(4):
        p1 = marker_corners[i]
        p2 = marker_corners[(i + 1) % 4]
        side_len = np.linalg.norm(p2 - p1)
        sides.append(side_len)
    
    mean_side_px = float(np.mean(sides))
    
    # Perspective quality check
    std_side = float(np.std(sides))
    perspective_error = std_side / max(mean_side_px, 1e-6)
    
    if mean_side_px < 20:
        return None, None, f"Marker terlalu kecil ({mean_side_px:.1f} px), butuh minimal 20 px"
    
    if perspective_error > max_perspective_error:
        return None, None, f"Perspektif marker terlalu miring (error {perspective_error:.2f})"
    
    # Calculate PPM (pixels per cm)
    ppm = mean_side_px / marker_size_cm
    
    marker_info = {
        "marker_id": marker_id,
        "marker": marker_corners,
        "marker_side_px": mean_side_px,
        "marker_size_cm": marker_size_cm,
        "ppm": ppm,
        "perspective_error": perspective_error,
        "sides_px": [round(s, 1) for s in sides]
    }
    
    return ppm, marker_info, None


# ==============================================================================
# Multi-channel Segmentation (HSV + LAB + GrabCut)
# ==============================================================================
def multi_channel_segmentation(img, ignored_polygon=None, border_px=None):
    """
    Advanced segmentation dengan 3-channel fusion + GrabCut refinement.
    Returns: (mask, contour, error_message)
    """
    cv2 = sys.modules.get("cv2")
    h, w = img.shape[:2]
    border = border_px or max(8, min(h, w) // 60)
    
    # === BACKGROUND SAMPLING ===
    margin = max(10, border * 2)
    samples = [
        img[0:margin, 0:margin],
        img[0:margin, w-margin:w],
        img[h-margin:h, 0:margin],
        img[h-margin:h, w-margin:w],
        img[0:margin, w//2-margin//2:w//2+margin//2],
        img[h-margin:h, w//2-margin//2:w//2+margin//2],
        img[h//2-margin//2:h//2+margin//2, 0:margin],
        img[h//2-margin//2:h//2+margin//2, w-margin:w],
    ]
    
    bg_pixels = np.concatenate([s.reshape(-1, 3) for s in samples])
    bg_color_bgr = np.median(bg_pixels, axis=0)
    
    # === CHANNEL 1: HSV Distance ===
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    bg_hsv = cv2.cvtColor(np.uint8([[bg_color_bgr]]), cv2.COLOR_BGR2HSV)[0, 0]
    
    hsv_dist = np.linalg.norm(hsv.astype(np.float32) - bg_hsv.astype(np.float32), axis=2)
    hsv_threshold = max(18, np.percentile(hsv_dist, 57))
    hsv_mask = (hsv_dist > hsv_threshold).astype(np.uint8) * 255
    
    # === CHANNEL 2: LAB Distance ===
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    bg_lab = cv2.cvtColor(np.uint8([[bg_color_bgr]]), cv2.COLOR_BGR2LAB)[0, 0]
    
    lab_dist = np.linalg.norm(lab.astype(np.float32) - bg_lab.astype(np.float32), axis=2)
    lab_threshold = max(14, np.percentile(lab_dist, 57))
    lab_mask = (lab_dist > lab_threshold).astype(np.uint8) * 255
    
    # === FUSION: Kombinasi HSV + LAB ===
    seed = ((hsv_mask > 0) | (lab_mask > 0)).astype(np.uint8) * 255
    
    # Ignore ArUco marker polygon jika ada
    if ignored_polygon is not None:
        cv2.fillPoly(seed, [ignored_polygon.astype(np.int32)], 0)
    
    # === GRABCUT REFINEMENT ===
    gc_mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)
    gc_mask[seed > 0] = cv2.GC_PR_FGD
    
    # Border definite background
    gc_mask[:border, :] = cv2.GC_BGD
    gc_mask[-border:, :] = cv2.GC_BGD
    gc_mask[:, :border] = cv2.GC_BGD
    gc_mask[:, -border:] = cv2.GC_BGD
    
    try:
        bgd_model = np.zeros((1, 65), np.float64)
        fgd_model = np.zeros((1, 65), np.float64)
        cv2.grabCut(img, gc_mask, None, bgd_model, fgd_model, 2, cv2.GC_INIT_WITH_MASK)
        
        grab_fg = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
        final_mask = cv2.bitwise_and(seed, grab_fg)
    except cv2.error:
        final_mask = seed
    
    # === MORPHOLOGICAL CLEANUP ===
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (max(5, border // 2 * 2 + 1),) * 2)
    final_mask = cv2.morphologyEx(final_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    final_mask = cv2.morphologyEx(final_mask, cv2.MORPH_OPEN, kernel, iterations=1)
    
    # === CONTOUR EXTRACTION ===
    contours, _ = cv2.findContours(final_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    min_area = h * w * 0.015
    valid_contours = [c for c in contours if cv2.contourArea(c) > min_area]
    
    if not valid_contours:
        return None, None, "Siluet bayi tidak terpisah dari latar"
    
    main_contour = max(valid_contours, key=cv2.contourArea)
    
    clean_mask = np.zeros((h, w), dtype=np.uint8)
    cv2.drawContours(clean_mask, [main_contour], -1, 255, -1)
    
    return clean_mask, main_contour, None


# ==============================================================================
# METHOD 1: MediaPipe Pose Landmark (Deep Learning with v3 improvements)
# ==============================================================================
def estimate_mediapipe(img, ppm=None, max_dim_cm=100.0, output_annotated_path=None):
    try:
        import cv2
        import mediapipe as mp
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision as mp_vision
    except ImportError as e:
        return {"success": False, "error": f"MediaPipe import failed: {e}"}

    model_path, err = ensure_model_file()
    if err:
        return {"success": False, "error": err}

    h, w = img.shape[:2]
    
    # Determine PPM (pixels per cm)
    if ppm is None:
        ppm = max(h, w) / max_dim_cm
        scale_source = "frame_calibration"
    else:
        scale_source = "provided"

    opts = mp_vision.PoseLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=model_path),
        running_mode=mp_vision.RunningMode.IMAGE,
        num_poses=1,
        min_pose_detection_confidence=0.35,
        min_pose_presence_confidence=0.35
    )
    
    with mp_vision.PoseLandmarker.create_from_options(opts) as detector:
        rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        detected = detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb))
    
    if not detected.pose_landmarks:
        return {
            "success": False,
            "error": "Pose landmark bayi tidak terdeteksi oleh MediaPipe. Coba ratakan posisi bayi atau gunakan metode Siluet Kontur.",
            "width_px": w,
            "height_px": h,
            "ppm": round(float(ppm), 2)
        }
    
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
    
    # Crown estimation (v3: improved head extension)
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
    
    # === v3: ANGLE CORRECTION ===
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
    
    # === v3: BBOX QUALITY CORRECTION ===
    used_landmarks = [0, 11, 12, 23, 24, leg_side_idx, leg_side_idx + 2, leg_side_idx + 4]
    pose_points = np.array([pt(i) for i in used_landmarks])
    x0, y0 = pose_points.min(axis=0)
    x1, y1 = pose_points.max(axis=0)
    
    pose_bbox_area = (x1 - x0) * (y1 - y0)
    coverage = pose_bbox_area / (w * h)
    
    bbox_quality = min(1.0, coverage / 0.12)
    edge_clipped = bool(x0 < 5 or y0 < 5 or x1 > w - 5 or y1 > h - 5)
    if edge_clipped:
        bbox_quality *= 0.55
    
    # === CONFIDENCE ===
    vis_scores = [visibility(i) for i in used_landmarks]
    base_confidence = float(np.mean(vis_scores))
    final_confidence = base_confidence * bbox_quality
    
    # === v3: INFANT PROPORTION ADJUSTMENT ===
    # MediaPipe trained on adults, bayi punya proporsi berbeda
    infant_correction = 1.15
    adjusted_length_px = corrected_length_px * infant_correction
    
    calculated_length_cm = round(float(adjusted_length_px / ppm), 1)

    annotated_saved = False
    if output_annotated_path:
        annotated = img.copy()
        lines = [
            (crown, shoulders, (0, 255, 255)),
            (shoulders, hips, (0, 255, 0)),
            (hips, knee, (255, 128, 0)),
            (knee, ankle, (255, 128, 0)),
            (ankle, heel, (255, 128, 0)),
        ]
        for p1, p2, color in lines:
            cv2.line(annotated, (int(p1[0]), int(p1[1])), (int(p2[0]), int(p2[1])), color, 3)

        for idx in [0, 11, 12, 23, 24, 25, 26, 27, 28, 29, 30]:
            pt_draw, _ = pt(idx), visibility(idx)
            cv2.circle(annotated, (int(pt_draw[0]), int(pt_draw[1])), 5, (0, 0, 255), -1)

        cv2.circle(annotated, (int(crown[0]), int(crown[1])), 6, (255, 0, 255), -1)

        osd_text = f"TB (MediaPipe v3): {calculated_length_cm} cm | Angle: {angle_deg:.1f}° | PPM: {ppm:.1f}"
        cv2.rectangle(annotated, (10, 10), (min(w - 10, 750), 50), (15, 23, 42), -1)
        cv2.putText(annotated, osd_text, (20, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (16, 185, 129), 2, cv2.LINE_AA)

        cv2.imwrite(output_annotated_path, annotated)
        annotated_saved = True

    return {
        "success": True,
        "method": "mediapipe",
        "method_name": "MediaPipe Pose v3 (Angle/BBox/Infant corrected)",
        "length_cm": calculated_length_cm,
        "length_px": round(float(adjusted_length_px), 1),
        "confidence": round(float(final_confidence), 3),
        "ppm": round(float(ppm), 2),
        "scale_source": scale_source,
        "quality": {
            "pose_bbox_px": [int(x0), int(y0), int(x1), int(y1)],
            "coverage": round(float(coverage), 3),
            "angle_deg": round(angle_deg, 1),
            "angle_correction": round(float(angle_correction_factor), 3),
            "infant_correction": infant_correction,
            "edge_clipped": bool(edge_clipped)
        },
        "segments_px": {
            "crown_to_shoulder": round(float(seg_crown_shoulder), 1),
            "shoulder_to_hip": round(float(seg_shoulder_hip), 1),
            "leg_length": round(float(leg_length), 1),
            "leg_side": "left" if leg_side_idx == 25 else "right"
        },
        "annotated_image": output_annotated_path if annotated_saved else None
    }


# ==============================================================================
# METHOD 2: Silhouette Multi-Channel Segmentation (v3: HSV+LAB+GrabCut)
# ==============================================================================
def estimate_contour_caliper(img, ppm=None, max_dim_cm=100.0, marker_info=None, output_annotated_path=None):
    try:
        import cv2
    except ImportError:
        return {"success": False, "error": "cv2 (opencv-python) is not installed"}

    h, w = img.shape[:2]
    
    # Determine PPM
    if ppm is None:
        ppm = max(h, w) / max_dim_cm
        scale_source = "frame_calibration"
    else:
        scale_source = "provided"

    # v3: Multi-channel segmentation
    mask, contour, error = multi_channel_segmentation(img, None)
    
    if error:
        return {"success": False, "method": "contour_caliper", "error": error}

    # === v3: Use minAreaRect (more robust than PCA) ===
    rect = cv2.minAreaRect(contour)
    (cx, cy), (width_rect, height_rect), angle_rect = rect
    
    length_px = float(max(width_rect, height_rect))
    width_px = float(min(width_rect, height_rect))
    angle_deg = float(angle_rect)
    
    # Get box corners
    box = cv2.boxPoints(rect)
    box = box.astype(np.float32)
    
    # Determine head/foot endpoints
    edge1_len = np.linalg.norm(box[0] - box[1])
    edge2_len = np.linalg.norm(box[1] - box[2])
    
    if edge1_len > edge2_len:
        pt_head = (box[0] + box[3]) / 2.0
        pt_foot = (box[1] + box[2]) / 2.0
    else:
        pt_head = (box[0] + box[1]) / 2.0
        pt_foot = (box[3] + box[2]) / 2.0
    
    if pt_head[1] > pt_foot[1]:
        pt_head, pt_foot = pt_foot, pt_head
    
    # === QUALITY METRICS ===
    area_ratio = cv2.contourArea(contour) / (h * w)
    
    touches_border = bool(np.any(mask[0, :] > 0) or 
                         np.any(mask[-1, :] > 0) or 
                         np.any(mask[:, 0] > 0) or 
                         np.any(mask[:, -1] > 0))
    
    base_confidence = 0.88
    coverage_factor = min(1.0, area_ratio / 0.18)
    edge_penalty = 0.55 if touches_border else 1.0
    
    confidence = float(base_confidence * coverage_factor * edge_penalty)
    
    # Shadow detection
    perimeter = cv2.arcLength(contour, True)
    hull = cv2.convexHull(contour)
    hull_perimeter = cv2.arcLength(hull, True)
    smoothness = hull_perimeter / max(perimeter, 1.0)
    
    if smoothness < 0.85:
        confidence *= 0.9

    calculated_length_cm = round(float(length_px / ppm), 1)

    annotated_saved = False
    if output_annotated_path:
        annotated = img.copy()
        # Gambar siluet kontur
        cv2.drawContours(annotated, [contour], -1, (0, 255, 255), 2)
        # Gambar kotak orientasi
        cv2.polylines(annotated, [box.astype(np.int32)], True, (0, 200, 0), 1, cv2.LINE_AA)
        # Gambar caliper
        draw_caliper_lines(annotated, pt_head, pt_foot, (cx, cy), angle_deg, 
                          color=(0, 255, 255), bar_len=int(width_px * 0.9))

        osd_text = f"TB (Contour v3 HSV+LAB): {calculated_length_cm} cm | PPM: {ppm:.1f} | Conf: {confidence:.2f}"
        cv2.rectangle(annotated, (10, 10), (min(w - 10, 780), 50), (15, 23, 42), -1)
        cv2.putText(annotated, osd_text, (20, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (14, 165, 233), 2, cv2.LINE_AA)

        cv2.imwrite(output_annotated_path, annotated)
        annotated_saved = True

    return {
        "success": True,
        "method": "contour_caliper",
        "method_name": "Multi-channel PCA contour v3 (HSV+LAB+GrabCut)",
        "length_cm": calculated_length_cm,
        "length_px": round(float(length_px), 1),
        "ppm": round(float(ppm), 2),
        "scale_source": scale_source,
        "angle_deg": round(float(angle_deg), 1),
        "confidence": round(float(confidence), 3),
        "quality": {
            "body_area_ratio": round(float(area_ratio), 3),
            "body_complete": bool(not touches_border),
            "contour_smoothness": round(float(smoothness), 3),
            "shadow_suspected": bool(smoothness < 0.85)
        },
        "annotated_image": output_annotated_path if annotated_saved else None
    }


# ==============================================================================
# METHOD 3: ArUco Optical Metrology (v3: Multi-dictionary + perspective check)
# ==============================================================================
def estimate_aruco_metric(img, marker_size_cm=10.0, output_annotated_path=None):
    try:
        import cv2
    except ImportError:
        return {"success": False, "error": "cv2 (opencv-python) is not installed"}

    h, w = img.shape[:2]
    
    # v3: Use improved ArUco detection
    aruco_ppm, marker_info, aruco_error = detect_aruco_ppm(img, marker_size_cm)
    
    if not aruco_ppm:
        return {
            "success": False,
            "error": aruco_error or "Marker ArUco tidak terdeteksi. Letakkan marker fisik (10x10 cm) di samping bayi."
        }
    
    ppm = aruco_ppm
    scale_source = "aruco"
    
    # Contour extraction with ArUco scale
    contour_result = estimate_contour_caliper(img, ppm=ppm, marker_info=marker_info, 
                                             output_annotated_path=None)
    
    if not contour_result.get("success"):
        return {
            "success": False,
            "error": f"Marker terdeteksi tapi siluet gagal: {contour_result.get('error')}"
        }

    calculated_length_cm = contour_result["length_cm"]

    annotated_saved = False
    if output_annotated_path:
        annotated = img.copy()
        
        # Draw ArUco marker
        marker_corners = marker_info["marker"].astype(np.int32)
        cv2.polylines(annotated, [marker_corners], True, (0, 0, 255), 3)
        marker_center = np.mean(marker_corners, axis=0).astype(int)
        cv2.putText(annotated, f"ArUco #{marker_info['marker_id']} ({marker_size_cm}cm)", 
                   (marker_center[0] - 50, marker_center[1] - 15),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 255), 2)
        
        osd_text = f"TB (ArUco v3): {calculated_length_cm} cm | Marker ID #{marker_info['marker_id']} | PPM: {ppm:.1f}"
        cv2.rectangle(annotated, (10, 10), (min(w - 10, 820), 50), (15, 23, 42), -1)
        cv2.putText(annotated, osd_text, (20, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (168, 85, 247), 2, cv2.LINE_AA)

        cv2.imwrite(output_annotated_path, annotated)
        annotated_saved = True

    return {
        "success": True,
        "method": "aruco_marker",
        "method_name": "ArUco Metrologi v3 (Multi-dict + Perspective check)",
        "length_cm": calculated_length_cm,
        "length_px": contour_result["length_px"],
        "ppm": round(float(ppm), 2),
        "scale_source": scale_source,
        "marker_id": marker_info["marker_id"],
        "marker_side_px": round(marker_info["marker_side_px"], 1),
        "marker_size_cm": marker_size_cm,
        "perspective_error": round(marker_info["perspective_error"], 3),
        "confidence": 0.97,
        "quality": contour_result.get("quality", {}),
        "annotated_image": output_annotated_path if annotated_saved else None
    }


# ==============================================================================
# METHOD 4: Auto Fusion (Smart weighted averaging)
# ==============================================================================
def estimate_auto_fusion(img, max_dim_cm=100.0, marker_size_cm=10.0, output_annotated_path=None):
    """v3: Smart fusion dengan hierarchical priority & weighted averaging."""
    try:
        import cv2
    except ImportError:
        return {"success": False, "error": "cv2 (opencv-python) is not installed"}
    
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
    
    # Run all methods
    mediapipe_result = estimate_mediapipe(img, ppm=ppm, output_annotated_path=None)
    contour_result = estimate_contour_caliper(img, ppm=ppm, marker_info=marker_info, 
                                             output_annotated_path=None)
    
    # ArUco result (same as contour if marker detected)
    if marker_info:
        aruco_result = contour_result.copy()
        aruco_result["method"] = "aruco_marker"
    else:
        aruco_result = {"success": False, "method": "aruco_marker", "error": aruco_error}
    
    # Collect valid results
    all_results = [mediapipe_result, contour_result, aruco_result]
    valid_results = [r for r in all_results if r.get("success", False)]
    
    if not valid_results:
        errors = "; ".join([r.get("error", "unknown") for r in all_results])
        return {
            "success": False,
            "method": "auto",
            "error": f"Semua metode gagal: {errors}"
        }
    
    # === FUSION STRATEGY ===
    # Priority 1: ArUco marker (ground truth)
    if aruco_result.get("success") and marker_info:
        result = aruco_result.copy()
        result["method"] = "auto"
        result["method_name"] = "Auto (ArUco ground-truth priority)"
        result["fusion_strategy"] = "aruco_priority"
        result["contributors"] = valid_results
        
        if output_annotated_path:
            estimate_aruco_metric(img, marker_size_cm, output_annotated_path)
        
        return result
    
    # Priority 2: Weighted average
    has_aruco_scale = (scale_source == "aruco")
    weights = []
    lengths = []
    
    for r in valid_results:
        method = r["method"]
        confidence = r["confidence"]
        
        # Base weight
        weight = confidence
        
        # Method multipliers
        if method == "contour_caliper":
            weight *= 1.8 if has_aruco_scale else 1.5
        elif method == "mediapipe":
            weight *= 1.0
        
        # Quality penalties
        quality = r.get("quality", {})
        if method == "mediapipe" and quality.get("edge_clipped", False):
            weight *= 0.6
        if method == "contour_caliper" and not quality.get("body_complete", True):
            weight *= 0.6
        
        weights.append(weight)
        lengths.append(r["length_cm"])
    
    weights = np.array(weights)
    lengths = np.array(lengths)
    
    # Normalize weights
    weights /= weights.sum()
    
    # Weighted average
    fused_length = float(np.average(lengths, weights=weights))
    fused_confidence = float(np.average([r["confidence"] for r in valid_results], weights=weights))
    
    # Dominant method
    dominant_idx = np.argmax(weights)
    dominant_method = valid_results[dominant_idx]["method"]
    
    result = {
        "success": True,
        "method": "auto",
        "method_name": f"Auto weighted fusion v3 (dominant: {dominant_method})",
        "length_cm": round(fused_length, 1),
        "confidence": round(fused_confidence, 3),
        "ppm": round(float(ppm), 2),
        "scale_source": scale_source,
        "fusion_strategy": "weighted_average",
        "weights": {
            valid_results[i]["method"]: round(float(weights[i]), 3) 
            for i in range(len(valid_results))
        },
        "contributors": valid_results
    }
    
    if output_annotated_path:
        # Annotate dengan metode dominan
        if dominant_method == "mediapipe":
            estimate_mediapipe(img, ppm=ppm, output_annotated_path=output_annotated_path)
        else:
            estimate_contour_caliper(img, ppm=ppm, marker_info=marker_info, 
                                    output_annotated_path=output_annotated_path)
    
    return result


# ==============================================================================
# MAIN ROUTER
# ==============================================================================
def main():
    parser = argparse.ArgumentParser(description="Saestu Multi-Method Baby Length Estimator v3")
    parser.add_argument("--image", required=True, help="Path to input photo")
    parser.add_argument("--method", default="auto", 
                       choices=["mediapipe", "contour_caliper", "aruco_marker", "auto"],
                       help="Metode estimasi (default: auto = smart fusion)")
    parser.add_argument("--max-dim-cm", type=float, default=100.0,
                       help="Panjang sisi terpanjang frame pada matras (cm, default: 100.0)")
    parser.add_argument("--marker-size-cm", type=float, default=10.0,
                       help="Ukuran fisik marker ArUco (cm, default: 10.0)")
    parser.add_argument("--output-annotated", default=None, help="Optional path to write annotated photo")
    args = parser.parse_args()

    if not os.path.exists(args.image):
        print(json.dumps({"success": False, "error": f"Image file not found: {args.image}"}))
        sys.exit(1)

    try:
        import cv2
    except ImportError:
        print(json.dumps({"success": False, "error": "OpenCV (cv2) is not installed"}))
        sys.exit(1)

    img = cv2.imread(args.image)
    if img is None:
        print(json.dumps({"success": False, "error": "Failed to decode image"}))
        sys.exit(1)

    if args.method == "mediapipe":
        result = estimate_mediapipe(img, max_dim_cm=args.max_dim_cm, 
                                   output_annotated_path=args.output_annotated)
    elif args.method == "contour_caliper":
        result = estimate_contour_caliper(img, max_dim_cm=args.max_dim_cm, 
                                         output_annotated_path=args.output_annotated)
    elif args.method == "aruco_marker":
        result = estimate_aruco_metric(img, marker_size_cm=args.marker_size_cm, 
                                      output_annotated_path=args.output_annotated)
    elif args.method == "auto":
        result = estimate_auto_fusion(img, max_dim_cm=args.max_dim_cm, 
                                     marker_size_cm=args.marker_size_cm,
                                     output_annotated_path=args.output_annotated)
    else:
        result = {"success": False, "error": f"Metode tidak dikenal: {args.method}"}

    print(json.dumps(result, indent=2))
    if not result.get("success"):
        sys.exit(1)


if __name__ == "__main__":
    main()
