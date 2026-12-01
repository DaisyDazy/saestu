#!/usr/bin/env python3
"""Burst capture dengan quality filtering real-time."""
import cv2
import numpy as np
from dataclasses import dataclass
from typing import List, Tuple

@dataclass
class FrameQuality:
    """Metrik kualitas per frame."""
    index: int
    timestamp: float
    sharpness: float  # Laplacian variance
    motion_score: float  # Frame-to-frame diff
    brightness: float  # Mean luminance
    body_coverage: float  # Ratio body bbox to frame
    has_aruco: bool
    aruco_perspective_error: float

def compute_sharpness(frame: np.ndarray) -> float:
    """Laplacian variance untuk blur detection."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(gray, cv2.CV_64F).var())

def compute_motion(frame: np.ndarray, prev_frame: np.ndarray) -> float:
    """Frame difference untuk motion blur detection."""
    if prev_frame is None:
        return 0.0
    gray_curr = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    gray_prev = cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY)
    diff = cv2.absdiff(gray_curr, gray_prev)
    return float(np.mean(diff))

def compute_body_coverage(frame: np.ndarray) -> Tuple[float, np.ndarray]:
    """Estimasi coverage tubuh bayi menggunakan fast skin detection."""
    h, w = frame.shape[:2]
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    
    # Skin range (infant skin tone)
    lower = np.array([0, 20, 50], dtype=np.uint8)
    upper = np.array([20, 150, 255], dtype=np.uint8)
    mask = cv2.inRange(hsv, lower, upper)
    
    # Morphological clean
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
    
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return 0.0, None
    
    c = max(contours, key=cv2.contourArea)
    x, y, bw, bh = cv2.boundingRect(c)
    
    # Coverage ratio
    coverage = (bw * bh) / (w * h)
    
    # Check framing quality (body tidak terpotong edge)
    edge_clearance = min(x, y, w - (x + bw), h - (y + bh))
    edge_penalty = 1.0 if edge_clearance > 20 else 0.6
    
    return coverage * edge_penalty, np.array([x, y, bw, bh])

def detect_aruco_quality(frame: np.ndarray) -> Tuple[bool, float]:
    """Cek keberadaan ArUco dan kualitas perspektif."""
    if not hasattr(cv2, 'aruco'):
        return False, 1.0
    
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    dictionary = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    
    if hasattr(cv2.aruco, 'ArucoDetector'):
        detector = cv2.aruco.ArucoDetector(dictionary)
        corners, ids, _ = detector.detectMarkers(gray)
    else:
        corners, ids, _ = cv2.aruco.detectMarkers(gray, dictionary)
    
    if ids is None or len(ids) == 0:
        return False, 1.0
    
    # Perspective error (variance dari 4 sisi marker)
    marker = corners[0][0].astype(np.float32)
    sides = [np.linalg.norm(marker[i] - marker[(i+1)%4]) for i in range(4)]
    mean_side = np.mean(sides)
    perspective_error = float(np.std(sides) / (mean_side + 1e-6))
    
    return True, perspective_error

class BurstCapture:
    """Burst capture manager dengan quality filtering."""
    
    def __init__(self, 
                 burst_size: int = 9,
                 min_sharpness: float = 100.0,
                 max_motion: float = 15.0,
                 min_coverage: float = 0.10):
        self.burst_size = burst_size
        self.min_sharpness = min_sharpness
        self.max_motion = max_motion
        self.min_coverage = min_coverage
    
    def capture_burst(self, cap: cv2.VideoCapture) -> List[Tuple[np.ndarray, FrameQuality]]:
        """Capture N frames dengan quality metrics."""
        frames = []
        prev_frame = None
        
        for i in range(self.burst_size):
            ret, frame = cap.read()
            if not ret:
                continue
            
            sharpness = compute_sharpness(frame)
            motion = compute_motion(frame, prev_frame)
            coverage, bbox = compute_body_coverage(frame)
            has_aruco, persp_err = detect_aruco_quality(frame)
            
            brightness = float(np.mean(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)))
            
            quality = FrameQuality(
                index=i,
                timestamp=cv2.getTickCount() / cv2.getTickFrequency(),
                sharpness=sharpness,
                motion_score=motion,
                brightness=brightness,
                body_coverage=coverage,
                has_aruco=has_aruco,
                aruco_perspective_error=persp_err
            )
            
            frames.append((frame.copy(), quality))
            prev_frame = frame
        
        return frames
    
    def filter_frames(self, frames: List[Tuple[np.ndarray, FrameQuality]]) -> List[Tuple[np.ndarray, FrameQuality]]:
        """Filter frames berdasarkan quality threshold."""
        valid = []
        
        for frame, quality in frames:
            # Hard constraints
            if quality.sharpness < self.min_sharpness:
                continue
            if quality.motion_score > self.max_motion:
                continue
            if quality.body_coverage < self.min_coverage:
                continue
            
            valid.append((frame, quality))
        
        # Sort by composite score
        def score(fq):
            frame, q = fq
            return (q.sharpness * 0.4 + 
                   (1.0 - min(q.motion_score / self.max_motion, 1.0)) * 0.3 +
                   q.body_coverage * 0.2 +
                   (1.0 if q.has_aruco else 0.0) * 0.1)
        
        valid.sort(key=score, reverse=True)
        
        # Keep top 60% or minimum 3 frames
        keep_count = max(3, int(len(valid) * 0.6))
        return valid[:keep_count]
