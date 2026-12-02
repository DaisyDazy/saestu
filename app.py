import os
import cv2
import numpy as np
import base64
from flask import Flask, request, jsonify, render_template_string
from flask_cors import CORS
from pathlib import Path

# Import v3 modules for hybrid estimation
from aruco_calibration import detect_aruco_ppm
from estimate_contour_v3 import estimate_contour_pca
from estimate_mediapipe_v3 import estimate_mediapipe_corrected
from ensemble_fusion import fuse_methods

app = Flask(__name__)
CORS(app)

MODEL_PATH = "pose_landmarker_full.task"

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Baby Height Estimator - MediaPipe</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background: #0b0f19;
            color: #f3f4f6;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 2rem 1rem;
        }
        .container {
            max-width: 1000px;
            width: 100%;
            background: #111827;
            border: 1px solid #1f2937;
            border-radius: 1.25rem;
            padding: 2rem;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
        }
        header {
            margin-bottom: 2rem;
            border-bottom: 1px solid #1f2937;
            padding-bottom: 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        h1 {
            font-size: 1.5rem;
            font-weight: 800;
            background: linear-gradient(135deg, #38bdf8, #818cf8);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .badge {
            background: rgba(56, 189, 248, 0.1);
            color: #38bdf8;
            border: 1px solid rgba(56, 189, 248, 0.3);
            padding: 0.35rem 0.75rem;
            border-radius: 9999px;
            font-size: 0.8rem;
            font-weight: 600;
        }
        .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2rem;
        }
        @media (max-width: 768px) {
            .grid { grid-template-columns: 1fr; }
        }
        .card {
            background: #161f30;
            border: 1px solid #233148;
            border-radius: 1rem;
            padding: 1.5rem;
            display: flex;
            flex-direction: column;
            gap: 1.25rem;
        }
        .control-group label {
            display: block;
            font-size: 0.85rem;
            font-weight: 600;
            color: #9ca3af;
            margin-bottom: 0.5rem;
        }
        input[type="number"], select {
            width: 100%;
            padding: 0.75rem 1rem;
            background: #0b0f19;
            border: 1px solid #374151;
            border-radius: 0.5rem;
            color: #fff;
            font-size: 0.95rem;
            outline: none;
        }
        input[type="number"]:focus {
            border-color: #38bdf8;
        }
        .dropzone {
            border: 2px dashed #374151;
            border-radius: 0.75rem;
            padding: 2rem 1rem;
            text-align: center;
            cursor: pointer;
            transition: all 0.2s ease;
            background: #0f172a;
        }
        .dropzone:hover {
            border-color: #38bdf8;
            background: #131d33;
        }
        .btn {
            background: linear-gradient(135deg, #0284c7, #6366f1);
            color: white;
            border: none;
            padding: 0.85rem 1.5rem;
            border-radius: 0.5rem;
            font-weight: 700;
            cursor: pointer;
            width: 100%;
            transition: opacity 0.2s;
        }
        .btn:hover { opacity: 0.9; }
        .btn-test {
            background: #1f2937;
            border: 1px solid #374151;
            color: #d1d5db;
            margin-top: 0.5rem;
        }
        .btn-test:hover { background: #374151; }
        .preview-box {
            position: relative;
            background: #0b0f19;
            border-radius: 0.75rem;
            border: 1px solid #233148;
            overflow: hidden;
            min-height: 360px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .preview-box img {
            max-width: 100%;
            height: auto;
            display: block;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
        }
        .metric-box {
            background: #0b0f19;
            border: 1px solid #233148;
            border-radius: 0.75rem;
            padding: 1rem;
            text-align: center;
        }
        .metric-label {
            font-size: 0.75rem;
            color: #9ca3af;
            text-transform: uppercase;
            letter-spacing: 0.05em;
        }
        .metric-val {
            font-size: 1.5rem;
            font-weight: 800;
            color: #10b981;
            margin-top: 0.25rem;
        }
        .metric-val.secondary {
            color: #38bdf8;
        }
        .loading-spinner {
            display: none;
            border: 4px solid rgba(255, 255, 255, 0.1);
            border-left-color: #38bdf8;
            border-radius: 50%;
            width: 36px;
            height: 36px;
            animation: spin 1s linear infinite;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div>
                <h1>Baby Height Estimator</h1>
                <p style="color: #9ca3af; font-size: 0.85rem; margin-top: 0.25rem;">Powered by Google MediaPipe Pose Landmarker</p>
            </div>
            <div class="badge">Scale: 1m max dimension</div>
        </header>

        <div class="grid">
            <div class="card">
                <h3 style="font-size: 1.1rem;">Input Settings</h3>
                <div class="control-group">
                    <label>Real-World Scale (Max Dimension in Meters)</label>
                    <input type="number" id="scaleInput" value="1.0" step="0.05" min="0.1">
                </div>

                <div class="dropzone" id="dropzone" onclick="document.getElementById('fileInput').click()">
                    <input type="file" id="fileInput" accept="image/*" style="display: none">
                    <div style="font-size: 2rem; margin-bottom: 0.5rem;">📸</div>
                    <div style="font-weight: 600; font-size: 0.95rem;">Click or Drag Photo Here</div>
                    <div style="font-size: 0.8rem; color: #9ca3af; margin-top: 0.25rem;" id="fileName">Supports JPG, PNG, WebP</div>
                </div>

                <button class="btn" id="analyzeBtn" onclick="analyzeUploadedImage()">Hitung Tinggi Badan</button>
                <button class="btn btn-test" onclick="loadSampleTest()">🧪 Gunakan Sample Gambar Bayi</button>
            </div>

            <div class="card">
                <h3 style="font-size: 1.1rem;">Hasil Deteksi & Pengukuran</h3>
                <div class="metrics-grid">
                    <div class="metric-box">
                        <div class="metric-label">Tinggi Segmented (Skeleton)</div>
                        <div class="metric-val" id="segmentedHeight">-- cm</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-label">Garis Lurus (Euclidean)</div>
                        <div class="metric-val secondary" id="straightHeight">-- cm</div>
                    </div>
                </div>

                <div class="preview-box" id="previewBox">
                    <div class="loading-spinner" id="spinner"></div>
                    <span id="emptyPlaceholder" style="color: #6b7280; font-size: 0.9rem;">Belum ada gambar yang diproses</span>
                    <img id="resultImage" style="display: none;" alt="Result visualization">
                </div>
            </div>
        </div>
    </div>

    <script>
        const fileInput = document.getElementById('fileInput');
        const fileName = document.getElementById('fileName');
        const spinner = document.getElementById('spinner');
        const emptyPlaceholder = document.getElementById('emptyPlaceholder');
        const resultImage = document.getElementById('resultImage');
        const segmentedHeight = document.getElementById('segmentedHeight');
        const straightHeight = document.getElementById('straightHeight');
        let currentBase64 = null;

        fileInput.addEventListener('change', function(e) {
            if (e.target.files.length > 0) {
                const file = e.target.files[0];
                fileName.innerText = file.name;
                const reader = new FileReader();
                reader.onload = function(evt) {
                    currentBase64 = evt.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        async function analyzeUploadedImage() {
            if (!currentBase64) {
                alert('Pilih gambar terlebih dahulu atau klik "Gunakan Sample Gambar Bayi"');
                return;
            }
            runInference(currentBase64);
        }

        async function loadSampleTest() {
            spinner.style.display = 'block';
            emptyPlaceholder.style.display = 'none';
            resultImage.style.display = 'none';

            try {
                const res = await fetch('/api/sample');
                const data = await res.json();
                currentBase64 = 'data:image/jpeg;base64,' + data.base64;
                fileName.innerText = "sample_baby.jpg";
                runInference(currentBase64);
            } catch(e) {
                alert('Gagal memuat sample: ' + e);
                spinner.style.display = 'none';
            }
        }

        async function runInference(b64) {
            spinner.style.display = 'block';
            emptyPlaceholder.style.display = 'none';
            resultImage.style.display = 'none';

            const scale = parseFloat(document.getElementById('scaleInput').value) || 1.0;

            try {
                const res = await fetch('/api/detect', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: b64, scale_meters: scale })
                });

                const data = await res.json();
                spinner.style.display = 'none';

                if (data.success) {
                    resultImage.src = 'data:image/jpeg;base64,' + data.annotated_image;
                    resultImage.style.display = 'block';
                    segmentedHeight.innerText = data.segmented_height_cm.toFixed(2) + ' cm';
                    straightHeight.innerText = data.straight_height_cm.toFixed(2) + ' cm';
                } else {
                    emptyPlaceholder.style.display = 'block';
                    emptyPlaceholder.innerText = 'Pose tidak terdeteksi: ' + (data.error || 'Pastikan seluruh tubuh bayi terlihat');
                }
            } catch (err) {
                spinner.style.display = 'none';
                emptyPlaceholder.style.display = 'block';
                emptyPlaceholder.innerText = 'Error: ' + err;
            }
        }
    </script>
</body>
</html>
"""

def process_pose(img_bgr, real_world_max_dimension_meters=1.0):
    """V3 Hybrid estimation dengan ensemble fusion (ArUco + Contour + MediaPipe)."""
    h, w = img_bgr.shape[:2]
    max_dim_cm = real_world_max_dimension_meters * 100.0
    marker_size_cm = 10.0  # Default ArUco marker size
    
    # Detect ArUco untuk scale calibration
    aruco_ppm, marker_info, aruco_error = detect_aruco_ppm(img_bgr, marker_size_cm)
    
    # Determine scale source
    if aruco_ppm:
        ppm = aruco_ppm
        scale_source = "aruco"
    else:
        ppm = max(h, w) / max_dim_cm
        scale_source = "frame_calibration"
    
    # Run all methods
    contour_result = estimate_contour_pca(img_bgr, ppm, scale_source, marker_info)
    mediapipe_result = estimate_mediapipe_corrected(img_bgr, ppm, scale_source, MODEL_PATH)
    
    # ArUco-calibrated contour result
    aruco_result = contour_result.copy()
    if marker_info:
        aruco_result.update({
            "method": "aruco_marker",
            "method_name": "ArUco-calibrated contour",
            "marker_id": marker_info["marker_id"],
            "marker_side_px": round(marker_info["marker_side_px"], 1),
            "marker_size_cm": marker_size_cm,
        })
    else:
        aruco_result = {
            "success": False,
            "method": "aruco_marker",
            "error": aruco_error or "Marker tidak terdeteksi"
        }
    
    # Ensemble fusion
    fused_result = fuse_methods([aruco_result, contour_result, mediapipe_result], 
                                 scale_source, marker_info)
    
    if not fused_result.get("success"):
        return None
    
    # Generate annotated image
    annotated = img_bgr.copy()
    
    # Draw ArUco marker if detected
    if marker_info and "corners" in marker_info:
        corners = marker_info["corners"]
        cv2.polylines(annotated, [np.int32(corners)], True, (0, 255, 255), 3)
        marker_center = np.mean(corners, axis=0).astype(int)
        cv2.putText(annotated, f"ArUco #{marker_info['marker_id']}", 
                    (marker_center[0] - 40, marker_center[1] - 10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 2)
    
    # Draw contour if available
    if contour_result.get("success") and "visualization" in contour_result:
        viz = contour_result["visualization"]
        if "caliper_top" in viz and "caliper_bottom" in viz:
            pt_top = tuple(map(int, viz["caliper_top"]))
            pt_bottom = tuple(map(int, viz["caliper_bottom"]))
            cv2.line(annotated, pt_top, pt_bottom, (0, 255, 0), 3)
            cv2.circle(annotated, pt_top, 8, (255, 0, 255), -1)
            cv2.circle(annotated, pt_bottom, 8, (0, 165, 255), -1)
    
    # HUD Overlay
    hud_x, hud_y, hud_w, hud_h = 20, 20, 500, 160
    overlay = annotated.copy()
    cv2.rectangle(overlay, (hud_x, hud_y), (hud_x + hud_w, hud_y + hud_h), (20, 20, 20), -1)
    cv2.addWeighted(overlay, 0.8, annotated, 0.2, 0, annotated)
    cv2.rectangle(annotated, (hud_x, hud_y), (hud_x + hud_w, hud_y + hud_h), (0, 255, 200), 1)
    
    cv2.putText(annotated, "SAESTU v3 HYBRID ESTIMATOR", (hud_x + 14, hud_y + 26),
                cv2.FONT_HERSHEY_DUPLEX, 0.5, (0, 255, 200), 1, cv2.LINE_AA)
    
    method_name = fused_result.get("method_name", "Hybrid Fusion")
    cv2.putText(annotated, f"Method: {method_name}", 
                (hud_x + 14, hud_y + 52), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (200, 200, 200), 1, cv2.LINE_AA)
    
    length_cm = fused_result["length_cm"]
    confidence = fused_result.get("confidence", 0.0)
    cv2.putText(annotated, f"Tinggi Badan: {length_cm:.1f} cm (conf: {confidence:.2f})", 
                (hud_x + 14, hud_y + 82), cv2.FONT_HERSHEY_DUPLEX, 0.58, (50, 255, 100), 2, cv2.LINE_AA)
    
    cv2.putText(annotated, f"Scale: {scale_source} | PPM: {ppm:.1f} px/cm", 
                (hud_x + 14, hud_y + 112), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (180, 220, 255), 1, cv2.LINE_AA)
    
    # Show fusion weights if available
    if "weights" in fused_result:
        weights_str = " | ".join([f"{k}: {v:.2f}" for k, v in fused_result["weights"].items()])
        cv2.putText(annotated, f"Weights: {weights_str}", 
                    (hud_x + 14, hud_y + 140), cv2.FONT_HERSHEY_SIMPLEX, 0.38, (150, 150, 150), 1, cv2.LINE_AA)
    
    return {
        "segmented_height_cm": float(length_cm),
        "straight_height_cm": float(length_cm),  # Same value for v3
        "annotated_bgr": annotated,
        "confidence": float(confidence),
        "method": fused_result.get("method"),
        "scale_source": scale_source
    }

@app.route("/")
def index():
    return render_template_string(HTML_TEMPLATE)

@app.route("/api/sample", methods=["GET"])
def get_sample():
    sample_path = r"C:\Users\arief\.gemini\antigravity-ide\brain\8dc935e2-c6c6-42f6-bf3e-a553e9fd223f\baby_fullbody_lying_1790114773945.jpg"
    if not os.path.exists(sample_path):
        return jsonify({"error": "Sample image not found"}), 404
    with open(sample_path, "rb") as f:
        b64_str = base64.b64encode(f.read()).decode("utf-8")
    return jsonify({"base64": b64_str})

@app.route("/api/detect", methods=["POST"])
def detect_endpoint():
    data = request.json or {}
    b64_img = data.get("image", "")
    scale_m = float(data.get("scale_meters", 1.0))

    if "," in b64_img:
        b64_img = b64_img.split(",")[1]

    img_bytes = base64.b64decode(b64_img)
    np_arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img is None:
        return jsonify({"success": False, "error": "Invalid image data"}), 400

    result = process_pose(img, scale_m)
    if result is None:
        return jsonify({"success": False, "error": "No pose detected"}), 200

    _, buffer = cv2.imencode(".jpg", result["annotated_bgr"])
    out_b64 = base64.b64encode(buffer).decode("utf-8")

    return jsonify({
        "success": True,
        "segmented_height_cm": result["segmented_height_cm"],
        "straight_height_cm": result["straight_height_cm"],
        "annotated_image": out_b64
    })

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
