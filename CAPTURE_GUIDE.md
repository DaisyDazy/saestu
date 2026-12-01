# Saestu v2 capture protocol

- Camera overhead, sensor plane parallel with mat. Do not measure from oblique side angle.
- Keep whole body, crown, both heels, and ArUco marker inside frame. No body part may touch frame edge.
- Use 1080p or higher. Target baby long axis 60–85% frame long axis; ArUco side at least 80 px.
- Put known-size ArUco marker in same mattress plane, close to baby. It becomes scale source for all methods.
- Use plain matte mat contrasting skin/clothes. Avoid shadows, blanket folds, glossy marker glare.
- Lock focus/exposure. Keep camera distance fixed after calibration. Camera height changes pixel scale.
- Capture burst while baby briefly still. `capture_v2.py --live --burst 9` selects sharp frames and reports median plus jitter.
- Results are decision support, not clinical diagnosis. Validate against infantometer before clinical use.

## Run

```powershell
cd H:\tugas\saestu\saestu-improved
python estimate_length_v2.py --image .\example\bayi1_tb61.3cm.jpg --method auto --max-dim-cm 100 --output-annotated .\result.jpg
python capture_v2.py --live --camera 0 --burst 9 --method auto --max-dim-cm 100 --marker-size-cm 10
```

`auto` is API default in `POST /api/v1/estimate-length`. Multipart fields:

```text
photo=<JPEG/PNG>
method=auto
max_dim_cm=100
marker_size_cm=10
```

Response exposes selected method, `scale_source`, confidence, PPM, and `contributors` for comparison.
