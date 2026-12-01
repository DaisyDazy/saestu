#!/usr/bin/env python3
"""ArUco marker detection dan PPM calibration."""
import cv2
import numpy as np

def detect_aruco_ppm(img: np.ndarray, 
                     marker_size_cm: float = 10.0,
                     max_perspective_error: float = 0.35) -> tuple:
    """
    Deteksi ArUco marker dan ekstraksi pixels-per-cm.
    
    Returns:
        (ppm, marker_info_dict, error_message)
    """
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
