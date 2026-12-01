# Quick Start Guide - SAESTU

## First Time Setup

### 1. Install Dependencies

**Backend (Python):**
```bash
pip install -r requirements.txt
```

**Frontend (Node.js):**
```bash
cd frontend
npm install
cd ..
```

### 2. Verify MediaPipe Model

Ensure `pose_landmarker.task` exists in the root directory. This file is required for AI-powered height measurement.

### 3. Update Sample Image Path (Optional)

If you want to use the sample image feature, edit `app.py` line 464 and update the path to your sample baby image:

```python
sample_path = r"C:\path\to\your\sample\baby\image.jpg"
```

## Running the Application

### Option 1: Automatic Start (Windows)

Double-click `start-app.bat` - This will automatically start both servers.

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application

Once both servers are running:
- **Frontend Interface**: http://localhost:3000
- **Backend API**: http://127.0.0.1:5000

## Application Overview

### Pages

1. **Dashboard** (`/dashboard`)
   - Measurement coverage statistics
   - Total children registered
   - Latest measurements list

2. **Data Balita** (`/data-balita`)
   - Browse all children
   - Filter by nutritional status
   - Search by name or NIK

3. **Ukur Sekarang** (`/ukur-sekarang`)
   - Upload baby photo
   - AI-powered height measurement
   - View segmented and straight height results

4. **Laporan** (`/laporan`)
   - Reports page (placeholder)

### Using the Measurement Feature

1. Navigate to "Ukur Sekarang" in the sidebar
2. Upload a photo of a baby lying down (full body must be visible)
3. Adjust scale if needed (default: 1.0 meter)
4. Click "Hitung Tinggi Badan"
5. View results:
   - **Segmented Height**: Sum of body segments
   - **Straight Height**: Direct head-to-heel distance
   - **Annotated Image**: Visual overlay showing detected pose

### Tips for Best Results

- Ensure the baby's entire body is visible in the photo
- Photo should be clear and well-lit
- Baby should be lying flat (not curled up)
- Avoid cluttered backgrounds
- Use the sample image first to test the system

## Troubleshooting

### "Cannot connect to backend"
- Ensure Flask server is running on port 5000
- Check terminal for error messages
- Verify no other service is using port 5000

### "No pose detected"
- Ensure full body is visible in the image
- Try the sample image to verify system is working
- Check image quality and lighting

### Build fails
- Delete `node_modules` and run `npm install` again
- Clear npm cache: `npm cache clean --force`
- Ensure Node.js version is 18 or higher

### Module not found (Python)
- Activate virtual environment if using one
- Run `pip install -r requirements.txt` again
- Check Python version (3.8+ required)

## Development

### Project Structure
```
saestu-improved/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # Page components
│   │   └── styles/     # CSS modules
│   └── ...
├── app.py             # Flask backend
├── requirements.txt   # Python dependencies
└── README.md          # Full documentation
```

### Making Changes

**Frontend:**
- Edit files in `frontend/src/`
- Changes auto-reload in dev mode
- Build for production: `npm run build`

**Backend:**
- Edit `app.py`
- Restart Flask server to see changes
- API endpoints are under `/api/`

## Next Steps

1. ✅ System is running
2. Test the measurement feature with sample image
3. Explore the dashboard and data management
4. Configure sample image path for your environment
5. Review `implementation-spec.md` for design details

## Support

For issues or questions:
- Check `README.md` for detailed documentation
- Review `implementation-spec.md` for design specifications
- Contact SAESTU development team

---

**Version**: 1.0.0
**Date**: December 2026
