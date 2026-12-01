#!/usr/bin/env python3
"""Kontur dengan HSV + LAB + GrabCut fusion."""
import cv2
import numpy as np

def multi_channel_segmentation(img: np.ndarray, 
                                ignored_polygon: np.ndarray = None,
                                border_px: int = None) -> tuple:
    """
    Advanced segmentation dengan 3-channel fusion + GrabCut refinement.
    
    Returns:
        (mask, contour, error_message)
    """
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


def estimate_contour_pca(img: np.ndarray,
                         ppm: float,
                         scale_source: str,
                         marker_info: dict = None) -> dict:
    """Estimasi dengan minAreaRect (robust terhadap outliers) + multi-channel segmentation."""
    
    # Don't ignore marker - it causes GrabCut to expand incorrectly
    mask, contour, error = multi_channel_segmentation(img, None)
    
    if error:
        return {"success": False, "method": "contour_caliper", "error": error}
    
    h, w = img.shape[:2]
    
    # === Use minAreaRect (more robust than PCA against outliers) ===
    rect = cv2.minAreaRect(contour)
    (cx, cy), (width, height), angle_rect = rect
    
    length_px = float(max(width, height))
    width_px = float(min(width, height))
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
    
    touches_border = (np.any(mask[0, :] > 0) or 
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
    
    length_cm = length_px / ppm
    
    return {
        "success": True,
        "method": "contour_caliper",
        "method_name": "Multi-channel PCA contour (HSV+LAB+GrabCut)",
        "length_cm": round(float(length_cm), 1),
        "length_px": round(float(length_px), 1),
        "ppm": round(float(ppm), 3),
        "scale_source": scale_source,
        "angle_deg": round(float(angle_deg), 1),
        "confidence": round(float(confidence), 3),
        "quality": {
            "body_area_ratio": round(float(area_ratio), 3),
            "body_complete": not touches_border,
            "contour_smoothness": round(float(smoothness), 3),
            "shadow_suspected": smoothness < 0.85
        }
    }
