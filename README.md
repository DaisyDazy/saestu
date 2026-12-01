# SAESTU - Sistema Monitoring Pertumbuhan Anak

Frontend implementation for SAESTU (Child Growth Monitoring System) based on Figma design specifications. This application provides a modern web interface for tracking toddler (balita) health data including weight and height measurements using AI-powered pose estimation.

## Features

- **Dashboard** - Overview of measurement coverage, total children, and latest measurements
- **Data Balita** - Child data management with filtering and search
- **Ukur Sekarang** - AI-powered height measurement using MediaPipe Pose Landmarker
- **Laporan** - Reports (placeholder for future development)

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **CSS Modules** - Scoped styling

### Backend
- **Flask** - Python web framework
- **MediaPipe** - Google's ML solution for pose detection
- **OpenCV** - Computer vision library
- **NumPy** - Numerical computations

## Project Structure

```
saestu-improved/
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── layouts/       # Layout components
│   │   │   ├── Sidebar.jsx    # Navigation sidebar
│   │   │   └── TopHeader.jsx  # Top header with search
│   │   ├── pages/             # Page components
│   │   │   ├── Dashboard.jsx  # Dashboard page
│   │   │   ├── DataBalita.jsx # Child data management
│   │   │   ├── UkurSekarang.jsx # Measurement page
│   │   │   └── Laporan.jsx    # Reports page
│   │   ├── styles/            # Global styles
│   │   ├── App.jsx            # Root component
│   │   └── main.jsx           # Entry point
│   ├── index.html             # HTML template
│   ├── vite.config.js         # Vite configuration
│   └── package.json           # Frontend dependencies
├── app.py                     # Flask backend server
├── requirements.txt           # Python dependencies
└── implementation-spec.md     # Design specification document
```

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.8+
- **pip** (Python package manager)

## Installation

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

Required packages:
- mediapipe==1.0.1
- numpy==2.4.2
- opencv-contrib-python-headless>=4.8.0
- flask
- flask-cors

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Download MediaPipe Model

The application requires the MediaPipe Pose Landmarker model file. Make sure `pose_landmarker.task` is in the root directory.

## Running the Application

### Start Backend Server (Terminal 1)

```bash
python app.py
```

The Flask backend will start at `http://127.0.0.1:5000`

### Start Frontend Dev Server (Terminal 2)

```bash
cd frontend
npm run dev
```

The React frontend will start at `http://localhost:3000`

The frontend is configured to proxy API requests to the Flask backend automatically.

## Usage

### 1. Dashboard
- View measurement coverage statistics
- See total registered children
- Track unmeasured children
- Browse latest measurements

### 2. Ukur Sekarang (Measure Now)
- Upload a photo of a baby lying down
- Adjust the scale parameter (default: 1.0 meter for max dimension)
- Click "Hitung Tinggi Badan" to process
- View results:
  - **Segmented Height** - Calculated by summing body segments (head, torso, legs)
  - **Straight Height** - Direct Euclidean distance from head to heel
- Or use the sample image with "Gunakan Sample Gambar Bayi"

### 3. Data Balita
- Browse all registered children
- Filter by nutritional status (Semua, Gizi Baik, Kurang, Risiko Stunting)
- Search by name or NIK (ID number)
- View child details including:
  - Name and ID
  - Gender and age
  - Parent name
  - Latest measurements
  - Nutritional status

### 4. Laporan
- Reports page (placeholder for future development)

## API Endpoints

### GET `/`
Returns the HTML template (legacy interface, not used by React app)

### GET `/api/sample`
Returns a base64-encoded sample baby image

**Response:**
```json
{
  "base64": "..."
}
```

### POST `/api/detect`
Processes an image and detects pose to estimate height

**Request:**
```json
{
  "image": "data:image/jpeg;base64,...",
  "scale_meters": 1.0
}
```

**Response (Success):**
```json
{
  "success": true,
  "segmented_height_cm": 76.42,
  "straight_height_cm": 74.18,
  "annotated_image": "..."
}
```

**Response (Error):**
```json
{
  "success": false,
  "error": "No pose detected"
}
```

## Design System

The application follows the SAESTU design system defined in `implementation-spec.md`:

### Colors
- **Primary**: Blue (#004EEB, #0040C1, #00359E)
- **Success**: Green (#087443, #D3F8DF)
- **Warning**: Yellow (#7F7200, #FFF9B5)
- **Error**: Red (#B42318, #FECDCA)
- **Neutral**: Grays (#121926 to #F8FAFC)

### Typography
- **Font**: Plus Jakarta Sans
- **Weights**: 400 (Regular), 500 (Medium), 600 (Semi Bold), 700 (Bold)

### Layout
- **Sidebar**: 248px fixed width
- **Header**: 80px height
- **Content**: 1112px max width

## Development

### Build for Production

```bash
cd frontend
npm run build
```

The production build will be created in `frontend/dist/`

### Preview Production Build

```bash
cd frontend
npm run preview
```

## Configuration

### Backend Configuration (app.py)

- **Host**: 127.0.0.1
- **Port**: 5000
- **Model Path**: `pose_landmarker.task`
- **Sample Image Path**: Update line 464 in `app.py` with your sample image path

### Frontend Configuration (vite.config.js)

- **Dev Port**: 3000
- **API Proxy**: Requests to `/api/*` are proxied to `http://127.0.0.1:5000`

## Troubleshooting

### Backend Issues

**Error: "pose_landmarker.task not found"**
- Ensure the MediaPipe model file is in the root directory
- Download from MediaPipe documentation if missing

**Error: "Sample image not found"**
- Update the sample image path in `app.py` line 464
- Or comment out the sample feature if not needed

**ModuleNotFoundError**
- Run `pip install -r requirements.txt`
- Ensure you're using Python 3.8+

### Frontend Issues

**Error: "Cannot connect to backend"**
- Ensure Flask backend is running on port 5000
- Check that CORS is enabled in Flask

**Blank page or styles not loading**
- Clear browser cache
- Ensure all CSS module files are present
- Check browser console for errors

**API requests failing**
- Verify the proxy configuration in `vite.config.js`
- Ensure both frontend and backend are running

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Future Enhancements

Based on the implementation spec, future development may include:

1. **Authentication & Authorization**
   - User login/logout
   - Role-based access control

2. **Child Management**
   - Add new child form (multi-step)
   - Edit child information
   - Delete child records
   - Child detail page

3. **Reports & Analytics**
   - Growth charts
   - Nutritional status reports
   - Export to PDF
   - Data visualization

4. **Real-time Features**
   - WebSocket updates
   - Live notifications
   - Collaborative editing

5. **Mobile Responsiveness**
   - Responsive layouts for tablet and mobile
   - Touch-optimized interactions
   - PWA support

## License

Internal project - SAESTU Development Team

## Contributing

This project follows the SAESTU design specification. When contributing:

1. Review `implementation-spec.md` for design guidelines
2. Match the Figma design exactly
3. Follow existing code patterns
4. Test on multiple browsers
5. Ensure accessibility compliance (WCAG AA)

## Contact

For questions or issues, contact the SAESTU development team.

---

**Version**: 1.0.0  
**Last Updated**: December 2026
