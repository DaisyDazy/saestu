# SAESTU UI Design - Frontend Implementation Specification

## Document Information
- **Figma File**: [SAESTU UI Design](https://www.figma.com/design/0IBm0L1Fs9jwlILxrYc4nc/SAESTU-UI-Design?node-id=60-2470&t=ESZZSZ7HNt9yhiWc-1)
- **Page Analyzed**: FIX (node-id: 60:2470)
- **Generated**: 2026-12-01
- **Purpose**: Complete technical specification for frontend implementation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Design System](#design-system)
3. [Pages and Layouts](#pages-and-layouts)
4. [Components](#components)
5. [Interactions](#interactions)
6. [Assets](#assets)
7. [Implementation Requirements](#implementation-requirements)

---

## 1. Project Overview

### Application Purpose
SAESTU is a child growth monitoring system (Stunting Prevention) for tracking toddler (balita) health data including weight and height measurements.

### Key Features
- Dashboard with measurement coverage statistics
- Child data management (Data Balita)
- Measurement tracking
- Nutritional status monitoring (Baik/Good, Kurang/Insufficient, Risiko/Risk)
- Reports generation

---

## 2. Design System

### 2.1 Colors

#### Primary Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Primary/900 | `#00359E` | Active navigation items text |
| Primary/800 | `#0040C1` | Primary buttons, links, gender badge (Male) |
| Primary/700 | `#004EEB` | Active navigation background, brand color, links |
| Primary/400 | `#528BFF` | Progress bar fill |
| Primary/100 | `#D1E0FF` | Icon button backgrounds, gender badge background |
| Primary/50 | `#EFF4FF` | Gender badge container |
| Primary/25 | `#F5F8FF` | Light progress bar text |

#### Neutral Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Neutral/900 | `#121926` | Primary text, headings |
| Neutral/800 | `#202939` | Secondary text |
| Neutral/600 | `#4B5565` | Tertiary text, ID numbers |
| Neutral/500 | `#697586` | Muted text, descriptions |
| Neutral/200 | `#E3E8EF` | Borders |
| Neutral/100 | `#EEF2F6` | Card borders, dividers |
| Neutral/50 | `#F8FAFC` | List item backgrounds |
| Neutral/25 | `#FCFCFD` | White variant, card text |
| Base/White | `#FFFFFF` | Card backgrounds, main background |

#### Success Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Success/700 | `#087443` | "Baik" (Good) status text |
| Success/100 | `#D3F8DF` | "Baik" status badge background, icon buttons |

#### Warning Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Warning/700 | `#7F7200` | "Kurang" (Insufficient) status text |
| Warning/100 | `#FFF9B5` | "Kurang" status badge background |

#### Error Colors
| Token | Hex | Usage |
|-------|-----|-------|
| Error/900 | `#7A271A` | Female gender badge text |
| Error/700 | `#B42318` | "Risiko" (Risk) status text, logout text |
| Error/200 | `#FECDCA` | "Risiko" status badge background |
| Error/100 | `#FEE4E2` | Female gender badge background |
| Error/50 | `#FEF3F2` | Female gender badge container |

#### Grayscale (Form Elements)
| Token | Hex | Usage |
|-------|-----|-------|
| Grayscale/Gray 04 | `#A1A1AA` | Input placeholder text |
| Grayscale/Gray 03 | `#D4D4D8` | Input borders |

#### Gradients
- **Dashboard Card Gradient**: `linear-gradient(251.34deg, #0055FF 0.46%, #001B51 100%)`
  - Used for the "Cakupan Penimbangan" (Measurement Coverage) card

### 2.2 Typography

#### Font Family
- **Primary Font**: Plus Jakarta Sans
- **Weights Used**: Regular (400), Medium (500), Semi Bold (600), Bold (700)

#### Text Styles

| Style Name | Font Size | Weight | Line Height | Letter Spacing | Usage |
|------------|-----------|--------|-------------|----------------|-------|
| Headings/H-3 | 34px | Bold (700) | 51px | 0 | Large numbers (128, 18) |
| Headings/H-5 | 24px | Bold (700) | 36px | 0 | Large percentages (85.9%) |
| Headings/H-6 | 20px | Medium (500) | 30px | 0 | Page titles (Dashboard, Data Balita) |
| Body/B-0 | 18px | Regular (400) | 20px | 0 | Card titles, section headers |
| Body/B-1 | 16px | Regular (400) | 24px | 0 | Child names (bold variant), input text |
| Body/B-2 | 14px | Regular (400) | 21px | 0 | Body text, links, measurements |
| Body/B-3 | 12px | Regular (400) | 18px | 0 | Navigation items, ID numbers, small text |

**Note**: Body/B-1 uses Bold (700) weight for child names in list items.

### 2.3 Spacing

#### Spacing Scale
Based on the layout analysis:
- **4px**: Minimal gaps, badge padding
- **6px**: Badge padding, divider spacing
- **8px**: Component gaps, icon spacing, border radius
- **10px**: Card internal padding, list item padding
- **12px**: Navigation item padding, component gaps
- **16px**: Card padding, section padding
- **18px**: Header padding, navigation icon spacing
- **20px**: Card padding, section spacing
- **28px**: Card gaps on dashboard

#### Layout Grid
- **Sidebar Width**: 248px
- **Top Header Height**: 80px
- **Main Content Left Margin**: 288px (248px sidebar + 40px padding)
- **Main Content Top Margin**: 120px (80px header + 40px padding)
- **Main Content Width**: 1112px
- **Total Design Width**: 1440px
- **Total Design Height**: 905px

### 2.4 Border Radius

| Element Type | Radius | Usage |
|--------------|--------|-------|
| Small | 4px | Tags, filters, gender badges |
| Medium | 8px | Cards, buttons, inputs, list items |
| Large | 12px | Status badges, logo |
| Full | 99px | Progress bars |

### 2.5 Shadows

#### Shadow/xs (Shadow/S1)
- **Values**: `0px 1px 2px 0px rgba(16, 24, 40, 0.05)`
- **Usage**: Buttons, inputs
- **CSS**: `box-shadow: 0px 1px 2px 0px rgba(16, 24, 40, 0.05);`

#### Drop Shadow/S1
- **Values**: `0px 1px 1px rgba(16, 24, 40, 0.05)`
- **Usage**: Cards
- **CSS**: `filter: drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.05));`

### 2.6 Icons

#### Icon Library
Feather Icons (or similar) with 24×24px default size, 20×20px for small variants

**Icons Used**:
- `home` - Dashboard navigation
- `users` - Data Balita navigation
- `file-text` - Reports navigation
- `airplay` - Measurement navigation
- `log-out` - Logout
- `arrow-right` - Links, navigation
- `chevron-right` - List item navigation
- `mail` - Search icon (placeholder)
- `bell` - Notifications
- `user` - User icon button
- `check-circle` - Success notifications
- `x` - Close button

---

## 3. Pages and Layouts

### 3.1 Layout Structure

All pages share a common layout structure:

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (248px)  │  Top Header (80px height)           │
│                   ├─────────────────────────────────────┤
│  - Logo           │                                     │
│  - Navigation     │  Main Content Area                  │
│  - Logout         │  (1112px width)                     │
│                   │                                     │
│                   │                                     │
└─────────────────────────────────────────────────────────┘
```

#### Responsive Behavior
**Note**: The design appears to be desktop-first at 1440px width. Responsive breakpoints are NOT explicitly defined in the Figma file and will need to be determined during implementation. 

**Recommended approach**:
- Mobile (< 768px): Collapse sidebar to hamburger menu
- Tablet (768px - 1024px): Fixed sidebar with smaller width
- Desktop (> 1024px): Full layout as designed

### 3.2 Page: Dashboard

**Route**: `/` or `/dashboard`  
**Node ID**: 61:4336  
**Figma Frame**: "Dashboard"

#### Layout Hierarchy

```
Dashboard Page
├── Top Header
│   ├── Page Title: "Dashboard"
│   └── Actions
│       ├── Search Input (320px width)
│       └── Notification Button
├── Main Content
│   ├── Statistics Row (3 cards)
│   │   ├── Cakupan Penimbangan (397px wide, gradient card)
│   │   ├── Total Balita (306px wide)
│   │   └── Belum Diukur (306px wide)
│   └── Pengukuran Terbaru Section
│       ├── Section Header
│       │   ├── Title: "Pengukuran Terbaru"
│       │   └── Link: "Lihat semua" with arrow
│       └── Measurement List (4 items visible)
└── Sidebar (shared)
```

#### Content Specifications

**Statistics Cards**:

1. **Cakupan Penimbangan** (Measurement Coverage)
   - Background: Gradient (Primary/700 to dark blue)
   - Width: 397px
   - Height: 142px
   - Padding: 16px
   - Contains:
     - Title: "Cakupan Penimbangan" (white, 18px)
     - Percentage: "85.9%" (white, 24px bold)
     - Progress bar: Full width, 8px height, rounded
       - Background: White (#FCFCFD)
       - Fill: Primary/400 (#528BFF)
       - Width: 307px of 365px (84.1%)
     - Summary text: "110 dari 128 balita" (white, 14px)
       - Bold number: "110"
       - Regular text: "dari 128 balita"

2. **Total Balita** (Total Children)
   - Background: White with border
   - Width: 306px
   - Contains:
     - Title: "Total Balita"
     - Number: "128" (34px bold)
     - Description: "balita terdaftar"
     - Bottom border separator
     - Link: "Data balita" with arrow icon
     - Icon button (top right): User icon, Primary/100 background

3. **Belum Diukur** (Not Measured)
   - Background: White with border
   - Width: 306px
   - Similar structure to Total Balita card
   - Contains:
     - Title: "Belum Diukur"
     - Number: "18" (34px bold)
     - Description: "balita perlu kunjungan"
     - Link: "Ukur sekarang" with arrow icon
     - Icon button (top right): Airplay icon, Success/100 background

**Pengukuran Terbaru Section** (Latest Measurements):
- Background: White card
- Width: 727px
- Padding: 16px 20px
- Border: 1px solid Neutral/200
- Border radius: 8px

**List Item Structure** (each measurement):
- Background: Neutral/50 (#F8FAFC)
- Height: 66px
- Padding: 10px 16px
- Border radius: 8px
- Gap between items: 12px

**List Item Fields**:
1. Child Name + ID
   - Name: 16px bold (e.g., "Muhammad Arka Pratama")
   - ID: 12px regular, Neutral/600 (e.g., "340407012893821")
   - Width: 200px

2. Gender + Age Badge
   - Container: Primary/50 or Error/50
   - Badge: Primary/100 or Error/100
   - Text: "L" or "P", 14px bold
   - Age: "14 bulan" or "8 bulan"
   - Width: 90px

3. Parent Name
   - Text: 14px regular (e.g., "Rina Kusuma")
   - Width: 90px

4. Measurements
   - Format: "9.8 kg / 76.2 cm"
   - Width: 105px
   - Separator: "/"

5. Status Badge
   - Variants:
     - **Baik** (Good): Success/100 bg, Success/700 text
     - **Kurang** (Insufficient): Warning/100 bg, Warning/700 text
     - **Risiko** (Risk): Error/200 bg, Error/700 text
   - Padding: 2px 8px
   - Border radius: 12px
   - Width: 64px
   - Center aligned

### 3.3 Page: Data Balita (Child Data Management)

**Route**: `/data-balita`  
**Node ID**: 61:4486  
**Figma Frame**: "Data Balita"

#### Layout Hierarchy

```
Data Balita Page
├── Top Header
│   ├── Page Title: "Data Balita"
│   └── Actions (same as Dashboard)
├── Main Content
│   ├── Page Header
│   │   ├── Left: Title + Description
│   │   │   ├── "Manajemen Balita" (20px medium)
│   │   │   └── Description text (14px)
│   │   └── Right: "Tambah Balita" Button (Primary)
│   ├── Filter Row
│   │   ├── Search Input (809px wide)
│   │   ├── Filter Dropdown (112px): "Terbaru"
│   │   └── Filter Dropdown (134px): "Semua"
│   ├── Tab Navigation
│   │   ├── Semua (Active)
│   │   ├── Gizi Baik
│   │   ├── Kurang
│   │   └── Risiko Stunting
│   └── Children List (wider version)
└── Sidebar (shared)
```

#### Content Specifications

**Page Header**:
- Height: 65px
- Contains:
  - Title: "Manajemen Balita" (20px medium)
  - Description: "Kelola data tumbuh kembang anak secara digital, akurat, dan terintegrasi untuk generasi bebas stunting." (14px)
  - Button: "Tambah Balita +" (Primary button, 173px wide)

**Filter Row**:
- Height: 44px
- Gap: 12px between inputs

**Tab Navigation**:
- Height: 32px
- Active tab: Filled background (Primary/50), rounded
- Inactive tabs: Text only
- Gap: 40px between tabs

**List Items** (wider version):
- Width: 1079px
- Same structure as Dashboard but with additional:
  - Chevron-right icon at the end (indicates clickable/detail view)
  - Parent name prefixed with "Ibu" (Mother)
  - Slightly adjusted column widths

### 3.4 Page: Data Balita - Tambah Balita (Add Child Form)

**Route**: `/data-balita/tambah`  
**Node ID**: 61:4817  
**Figma Frame**: "Data Balita - Tambah Balita - Identitas Dasar"

#### Layout Hierarchy

```
Add Child Page
├── Top Header (same)
├── Main Content
│   ├── Page Header (same as Data Balita)
│   └── Form Section
│       ├── Form Title: "Identitas Dasar Balita"
│       ├── Form Fields (multiple input fields)
│       └── Action Buttons
│           ├── "Batal" (Cancel - Secondary)
│           └── "Lanjut" (Next - Primary)
└── Sidebar (shared)
```

**Note**: The form details are visible in the metadata but specific field layouts would need deeper inspection. The form appears to be a multi-step process for adding child information.

### 3.5 Page: Data Balita - Success Notification

**Route**: N/A (Modal/Toast)  
**Node ID**: 61:4616  
**Figma Frame**: "Data Balita - Tambah Balita - Berhasil Ditambah"

#### Layout

**Success Toast/Modal**:
- Position: Top right corner (over data list)
- Width: 397px
- Height: 101px
- Background: White
- Border radius: 8px
- Shadow: Drop shadow
- Padding: 12px 16px

**Content**:
- Icon: Check-circle (Success green)
- Title: "Balita Terdaftar"
- Message: "Muhammad Arka Pratama berhasil ditambahkan."
- Close button: X icon (top right)

---

## 4. Components

### 4.1 Sidebar Component

**Specifications**:
- Width: 248px
- Height: 905px (full height)
- Background: White
- Border right: 1px solid Neutral/100
- Fixed position

**Structure**:
```
Sidebar
├── Logo Section (top, 104px height)
│   ├── Logo Icon (40×40px, Primary/700 background)
│   └── Brand Text: "SAESTU" (20px bold)
├── Navigation Section (middle, starts at 104px)
│   └── Navigation Items (gap: 12px)
│       ├── Item (default state)
│       ├── Item (active state)
│       └── Item (hover state)
└── Logout Section (bottom, 781px from top)
    └── Logout Item (Error/700 text)
```

**Navigation Item States**:

1. **Default State**:
   - Background: Transparent
   - Text color: Neutral/900
   - Font: 12px regular
   - Padding: 10px 12px
   - Icon color: Neutral/900

2. **Active State**:
   - Background: Primary/700 (full blue)
   - Text color: White
   - Font: 12px semi-bold
   - Icon color: White
   - Border radius: 4px

3. **Hover State** (inferred):
   - Background: Primary/50
   - Text color: Primary/900

**Navigation Items**:
1. Dashboard - `home` icon
2. Data Balita - `users` icon
3. Laporan - `file-text` icon
4. Ukur Sekarang - `airplay` icon

**Logout**:
- Text: "Keluar"
- Color: Error/700
- Icon: `log-out`
- Position: Fixed to bottom

### 4.2 Top Header Component

**Specifications**:
- Width: 1192px (full width minus sidebar)
- Height: 80px
- Background: White
- Border bottom: 1px solid Neutral/100
- Position: Fixed
- Left: 248px (after sidebar)

**Structure**:
```
Top Header
├── Page Title (left)
│   └── Text: Dynamic (20px medium)
└── Actions (right)
    ├── Search Input (320px)
    └── Notification Button (44×44px)
```

**Search Input**:
- Width: 320px
- Height: 44px
- Placeholder: "Cari"
- Icon: `mail` (left side, 20×20px)
- Border: 1px solid Grayscale/Gray 03
- Border radius: 8px
- Shadow: xs

**Notification Button**:
- Size: 44×44px
- Background: Primary/800
- Icon: `bell` (white, 20×20px)
- Border radius: 8px
- Shadow: xs

### 4.3 Button Component

**Variants**:

1. **Primary Button**
   - Background: Primary/800
   - Text color: White
   - Border: 1px solid Primary/800
   - Padding: 12px 20px
   - Border radius: 8px
   - Shadow: xs
   - Font: 14px medium
   - States:
     - Hover: Primary/700 background
     - Active: Primary/900 background
     - Disabled: Opacity 0.4

2. **Secondary Button**
   - Background: White
   - Text color: Neutral/900
   - Border: 1px solid Neutral/200
   - Same dimensions as Primary
   - States:
     - Hover: Neutral/50 background
     - Active: Neutral/100 background

3. **Icon Button** (small)
   - Size: 32×32px
   - Padding: 6px
   - Border radius: 8px
   - Variants:
     - Primary/100 background (blue)
     - Success/100 background (green)
     - Error/100 background (red)
   - Icon size: 20×20px

**Button with Icon**:
- Text + Icon layout
- Icon: 24×24px arrow-right
- Gap: 4px
- Icon position: Right side

### 4.4 Input Field Component

**Default Input**:
- Height: 44px
- Padding: 10px 14px
- Border: 1px solid Grayscale/Gray 03
- Border radius: 8px
- Shadow: xs
- Font: 16px regular
- Placeholder color: Grayscale/Gray 04

**States**:
- **Focus**: Border color changes to Primary/400, shadow increases
- **Error**: Border color Error/700, error message below (12px, Error/700)
- **Disabled**: Background Neutral/50, text Neutral/400

**Search Input Variant**:
- Icon: Left side (mail icon, 20×20px)
- Icon gap: 8px
- Placeholder: "Cari" or "Cari nama balita atau NIK"

**Dropdown Input**:
- Same as default input
- Chevron-down icon (right side)
- Icon size: 20×20px

### 4.5 Card Component

**Default Card**:
- Background: White
- Border: 1px solid Neutral/100 or Neutral/200
- Border radius: 8px
- Shadow: Drop shadow S1
- Padding: 16px or 20px

**Gradient Card** (Dashboard coverage):
- Background: `linear-gradient(251.34deg, #0055FF 0.46%, #001B51 100%)`
- Border radius: 8px
- Padding: 16px
- Shadow: Drop shadow S1
- Text color: White variants

**Stats Card**:
- Width: 306px
- Height: 142px
- Contains:
  - Title (18px)
  - Large number (34px bold)
  - Description text (14px)
  - Divider line (optional)
  - Link with icon (optional)
  - Icon button (top right, optional)

### 4.6 Status Badge Component

**Specifications**:
- Height: 25px
- Padding: 2px 8px
- Border radius: 12px
- Font: 14px regular
- Center aligned text
- Inline-block display

**Variants**:

| Status | Background | Text Color | Usage |
|--------|------------|------------|-------|
| Baik | Success/100 (#D3F8DF) | Success/700 (#087443) | Good nutritional status |
| Kurang | Warning/100 (#FFF9B5) | Warning/700 (#7F7200) | Insufficient status |
| Risiko | Error/200 (#FECDCA) | Error/700 (#B42318) | Risk of stunting |

### 4.7 Gender + Age Badge Component

**Specifications**:
- Height: 29px
- Display: Inline-flex
- Gap: 4px
- Padding: 4px (left), 8px (right)
- Border radius: 4px

**Structure**:
```
Badge Container
├── Gender Icon Box
│   ├── Size: 21×21px
│   ├── Border radius: 4px
│   └── Text: "L" or "P" (14px bold, center)
└── Age Text
    └── Text: "14 bulan" (14px regular)
```

**Variants**:

1. **Male (L)**
   - Container background: Primary/50 (#EFF4FF)
   - Icon box background: Primary/100 (#D1E0FF)
   - Text color: Primary/800 (#0040C1)

2. **Female (P)**
   - Container background: Error/50 (#FEF3F2)
   - Icon box background: Error/100 (#FEE4E2)
   - Text color: Error/900 (#7A271A)

### 4.8 List Item Component

**Specifications**:
- Height: 66px
- Background: Neutral/50 (#F8FAFC)
- Border radius: 8px
- Padding: 10px 16px
- Display: Flex
- Align items: Center
- Justify: Space between

**Dashboard Variant** (narrower):
- Width: 694px
- Columns:
  1. Name + ID (200px)
  2. Gender + Age (90px)
  3. Parent name (90px)
  4. Measurements (105px)
  5. Status badge (64px)

**Data Balita Variant** (wider):
- Width: 1079px
- Same structure but with:
  - Chevron-right icon at the end
  - Adjusted column widths
  - Clickable/hoverable behavior

**Hover State** (inferred):
- Background: White
- Border: 1px solid Primary/100
- Cursor: Pointer

### 4.9 Progress Bar Component

**Specifications**:
- Height: 8px
- Width: 100% (container relative)
- Border radius: 99px (fully rounded)
- Background: White or Neutral/25
- Fill color: Primary/400

**Usage**:
- Dashboard coverage card
- Fill percentage: Dynamic (e.g., 84.1% = 307px of 365px)

### 4.10 Tab Navigation Component

**Specifications**:
- Height: 32px
- Display: Inline-flex
- Gap: 40px (between tabs)

**Tab Item**:
- Padding: 4px 12px
- Border radius: 4px (for active state)
- Font: 14px regular
- Transition: All 0.2s ease

**States**:
1. **Active**:
   - Background: Neutral/50 or transparent filled
   - Text color: Neutral/900
   - Font weight: Medium

2. **Inactive**:
   - Background: Transparent
   - Text color: Neutral/600
   - Font weight: Regular

3. **Hover**:
   - Text color: Primary/700

**Tabs** (Data Balita page):
- Semua (All)
- Gizi Baik (Good nutrition)
- Kurang (Insufficient)
- Risiko Stunting (Stunting risk)

### 4.11 Success Toast/Notification Component

**Specifications**:
- Width: 397px
- Height: 101px
- Background: White
- Border radius: 8px
- Padding: 12px 16px
- Shadow: Drop shadow S1
- Position: Fixed (top-right)

**Structure**:
```
Toast
├── Icon (left)
│   └── check-circle (24×24px, Success/700)
├── Content (center, flex-grow)
│   ├── Title: "Balita Terdaftar" (16px medium)
│   └── Message: "..." (14px regular)
└── Close Button (right)
    └── X icon (24×24px)
```

**Animation** (inferred):
- Entrance: Slide from right + fade in
- Duration: 300ms
- Auto-dismiss: 5 seconds
- Exit: Fade out + slide right

---

## 5. Interactions

### 5.1 Navigation

**Sidebar Navigation**:
- **Click**: Navigate to corresponding page
- **Active State**: Highlight current page with Primary/700 background
- **Hover**: Show hover state (Primary/50 background)
- **Transition**: 200ms ease

**Breadcrumb/Back Navigation**:
- Not explicitly shown in the design
- Recommend implementing for form flows

### 5.2 Buttons

**Click Interactions**:
- **Primary Button**: 
  - Hover: Darken background
  - Active: Pressed state (scale 0.98)
  - Transition: 150ms ease
  
- **Icon Button**:
  - Hover: Increase shadow, slight scale (1.05)
  - Active: Scale back to 1
  
- **Link Buttons** (with arrow):
  - Hover: Arrow moves right 2px, text color darkens
  - Cursor: Pointer

### 5.3 Forms and Validation

**Input Fields**:
- **Focus**: 
  - Border color: Primary/400
  - Shadow: 0 0 0 3px rgba(0, 85, 255, 0.1)
  - Outline: None

- **Blur**: Remove focus styles

- **Validation**:
  - **Error**: Red border, error message below
  - **Success**: Green border (optional)
  - Real-time validation for specific fields (email, phone)

**Form Submission**:
1. Disable submit button during processing
2. Show loading indicator
3. On success: Show toast notification
4. On error: Display error messages

### 5.4 Dropdowns and Filters

**Dropdown Interaction**:
- **Click**: Open dropdown menu
- **Menu Position**: Below input, aligned left
- **Menu Max Height**: 300px with scroll
- **Item Hover**: Background Neutral/50
- **Item Select**: Close menu, update input value

**Tab Filters**:
- **Click**: Switch active tab, filter list
- **Transition**: Fade out old content, fade in new (300ms)
- **Active Indicator**: Background fill

### 5.5 List Items

**Dashboard List** (read-only):
- **Hover**: Subtle background lightening
- No click action shown

**Data Balita List** (clickable):
- **Hover**: 
  - Background: White
  - Border: 1px solid Primary/100
  - Cursor: Pointer
  - Chevron icon shifts right 2px

- **Click**: Navigate to child detail page (not shown in design)

### 5.6 Modals and Toasts

**Success Toast**:
- **Trigger**: After form submission success
- **Position**: Fixed top-right (offset: 16px from top/right)
- **Entrance**: Slide from right + fade in
- **Display Duration**: 5 seconds
- **Dismiss**: 
  - Auto-dismiss after 5s
  - Manual dismiss via X button
  - Click anywhere outside (optional)
- **Exit**: Fade out + slide right

**Modal** (inferred, not explicitly shown):
- **Background Overlay**: rgba(0, 0, 0, 0.5)
- **Click Outside**: Close modal
- **ESC Key**: Close modal
- **Scroll Lock**: Prevent body scroll when open

### 5.7 Search

**Search Input**:
- **Type**: Real-time or on-submit search
- **Debounce**: 300ms (recommended)
- **Minimum Characters**: 2 or 3
- **Clear Button**: Show X icon when input has value
- **Empty State**: Show "No results" message

**Search Behavior** (recommended):
- Search in: Child name, ID number, parent name
- Case-insensitive
- Partial matching

### 5.8 Loading States

**Component Loading** (inferred, not explicitly shown):
- **List**: Skeleton loaders matching list item structure
- **Cards**: Skeleton loaders matching card structure
- **Buttons**: Spinner icon + disabled state

### 5.9 Empty States

**Empty List** (inferred, not shown):
- Icon + message centered
- Call-to-action button: "Tambah Balita"

---

## 6. Assets

### 6.1 Icons

**Icon Source**: Feather Icons or similar line icon set

**Required Icons**:
| Icon Name | Usage | Size |
|-----------|-------|------|
| home | Dashboard nav | 24×24px |
| users | Data Balita nav | 24×24px |
| file-text | Reports nav | 24×24px |
| airplay | Measurement nav | 24×24px |
| log-out | Logout | 24×24px |
| arrow-right | Links, navigation | 24×24px |
| chevron-right | List items | 24×24px |
| mail | Search placeholder | 20×20px |
| bell | Notifications | 20×20px |
| user | Icon button | 20×20px |
| check-circle | Success | 24×24px |
| x | Close | 24×24px |

**Export Format**: SVG (preferred) or PNG @2x for retina

**Figma Asset URLs** (temporary, expire in 7 days):
```
arrow-right: https://www.figma.com/api/mcp/asset/911c783e-7afb-401d-8688-f07f1b100cbe.svg
user: https://www.figma.com/api/mcp/asset/33125179-6b3a-4077-b4d3-77ae8ca45911.svg
airplay: https://www.figma.com/api/mcp/asset/15c98a53-5329-4755-af6f-f87750e9edd4.svg
mail: https://www.figma.com/api/mcp/asset/29854c87-5b8e-48dd-8ac4-c8366a6cf1a3.svg
bell: https://www.figma.com/api/mcp/asset/c5d5e025-7a55-4311-ad79-6f784ee5a0c1.svg
home: https://www.figma.com/api/mcp/asset/d8bc0799-d93c-40f1-934a-fcb4d5c9a564.svg
users: https://www.figma.com/api/mcp/asset/afdd0945-227e-4efb-ac9c-28182aa068bc.svg
file-text: https://www.figma.com/api/mcp/asset/129595dc-f3ae-4313-ab9a-5176462ce76a.svg
airplay: https://www.figma.com/api/mcp/asset/4487da2c-452c-484c-94aa-d3a558b5dedf.svg
log-out: https://www.figma.com/api/mcp/asset/5bd29f7e-b1ce-4977-b30d-13cd930ba484.svg
```

**Action Required**: Download these assets immediately and store in project assets folder.

### 6.2 Images

**Logo**:
- Currently shown as a solid blue square (40×40px)
- **Action Required**: Determine if actual logo image is needed
- Format: SVG preferred, or PNG @2x (80×80px)

**Avatar Placeholders**:
- Not shown in current design
- May be needed for child profiles or parent information
- Recommended size: 40×40px, 64×64px, 128×128px

### 6.3 Fonts

**Font Family**: Plus Jakarta Sans

**Required Weights**:
- Regular (400)
- Medium (500)
- Semi Bold (600)
- Bold (700)

**Font Loading**:
```html
<!-- Google Fonts CDN -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**Or install via npm**:
```bash
npm install @fontsource/plus-jakarta-sans
```

---

## 7. Implementation Requirements

### 7.1 Suggested Component Architecture

#### Component Hierarchy
```
App
├── Layouts
│   ├── MainLayout
│   │   ├── Sidebar
│   │   │   ├── Logo
│   │   │   ├── NavigationMenu
│   │   │   │   └── NavigationItem (×4)
│   │   │   └── LogoutButton
│   │   ├── TopHeader
│   │   │   ├── PageTitle
│   │   │   ├── SearchInput
│   │   │   └── NotificationButton
│   │   └── PageContent (slot)
│   └── AuthLayout (future)
├── Pages
│   ├── Dashboard
│   │   ├── StatsCard (×3)
│   │   │   ├── GradientCard (special variant)
│   │   │   └── DefaultCard
│   │   └── MeasurementSection
│   │       ├── SectionHeader
│   │       └── MeasurementList
│   │           └── MeasurementItem (×N)
│   ├── DataBalita
│   │   ├── PageHeader
│   │   ├── FilterBar
│   │   │   ├── SearchInput
│   │   │   └── FilterDropdown (×2)
│   │   ├── TabNavigation
│   │   └── ChildList
│   │       └── ChildListItem (×N)
│   ├── AddChild (Form)
│   └── ChildDetail (inferred, not in design)
├── Components (Shared)
│   ├── Button
│   │   ├── PrimaryButton
│   │   ├── SecondaryButton
│   │   └── IconButton
│   ├── Input
│   │   ├── TextInput
│   │   ├── SearchInput
│   │   └── DropdownInput
│   ├── Badge
│   │   ├── StatusBadge
│   │   └── GenderAgeBadge
│   ├── Card
│   ├── ProgressBar
│   ├── Toast
│   └── Icon
└── Utils
    ├── theme.js (design tokens)
    └── helpers.js
```

### 7.2 Page Routing

**Recommended Routes**:
```javascript
const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    component: Dashboard,
    meta: { title: 'Dashboard' }
  },
  {
    path: '/data-balita',
    component: DataBalita,
    meta: { title: 'Data Balita' }
  },
  {
    path: '/data-balita/tambah',
    component: AddChild,
    meta: { title: 'Tambah Balita' }
  },
  {
    path: '/data-balita/:id',
    component: ChildDetail,
    meta: { title: 'Detail Balita' }
  },
  {
    path: '/laporan',
    component: Reports,
    meta: { title: 'Laporan' }
  },
  {
    path: '/ukur-sekarang',
    component: Measurement,
    meta: { title: 'Ukur Sekarang' }
  }
];
```

### 7.3 State Management

**Recommended State Structure**:
```javascript
{
  auth: {
    user: null,
    isAuthenticated: false
  },
  children: {
    list: [],
    selectedChild: null,
    filters: {
      search: '',
      status: 'all',
      sortBy: 'latest'
    },
    pagination: {
      page: 1,
      perPage: 20,
      total: 0
    }
  },
  measurements: {
    latest: [],
    history: []
  },
  stats: {
    coverage: 0,
    totalChildren: 0,
    unmeasured: 0
  },
  ui: {
    loading: false,
    toast: {
      show: false,
      message: '',
      type: 'success'
    }
  }
}
```

**State Management Library**:
- **React**: Redux Toolkit or Zustand
- **Vue**: Vuex or Pinia
- **Svelte**: Svelte stores

### 7.4 Data Requirements

#### Child Data Model
```typescript
interface Child {
  id: string;
  name: string;
  nik: string; // National ID
  gender: 'L' | 'P'; // L = Laki-laki (Male), P = Perempuan (Female)
  birthDate: Date;
  ageMonths: number;
  parentName: string;
  measurements: Measurement[];
  nutritionStatus: 'baik' | 'kurang' | 'risiko';
  createdAt: Date;
  updatedAt: Date;
}
```

#### Measurement Data Model
```typescript
interface Measurement {
  id: string;
  childId: string;
  weight: number; // in kg
  height: number; // in cm
  measuredBy: string;
  measuredAt: Date;
  nutritionStatus: 'baik' | 'kurang' | 'risiko';
  notes?: string;
}
```

#### Stats Data Model
```typescript
interface DashboardStats {
  coverage: {
    percentage: number;
    measured: number;
    total: number;
  };
  totalChildren: number;
  unmeasured: number;
}
```

### 7.5 API Requirements

**Base URL**: `{API_BASE_URL}/api/v1`

#### Endpoints

**Authentication**:
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user

**Dashboard**:
- `GET /dashboard/stats` - Get dashboard statistics
- `GET /dashboard/latest-measurements` - Get latest measurements (limit: 4)

**Children**:
- `GET /children` - List all children (with filters, pagination)
  - Query params: `search`, `status`, `page`, `perPage`, `sortBy`
- `GET /children/:id` - Get child detail
- `POST /children` - Add new child
- `PUT /children/:id` - Update child
- `DELETE /children/:id` - Delete child

**Measurements**:
- `GET /measurements` - List measurements
- `POST /measurements` - Add new measurement
- `GET /measurements/child/:childId` - Get child measurement history

**Reports**:
- `GET /reports` - List reports
- `GET /reports/:id` - Get specific report
- `POST /reports/generate` - Generate new report

#### Response Format
```json
{
  "success": true,
  "data": {},
  "message": "Success message",
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 100
  }
}
```

#### Error Format
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": []
  }
}
```

### 7.6 Accessibility Requirements

**WCAG 2.1 Level AA Compliance**:

1. **Color Contrast**:
   - Text contrast ratio: At least 4.5:1 for normal text
   - Large text: At least 3:1
   - **Verify**: Warning/700 (#7F7200) on Warning/100 (#FFF9B5) - may need adjustment

2. **Keyboard Navigation**:
   - All interactive elements accessible via Tab
   - Visible focus indicators
   - Logical tab order
   - Escape key closes modals/dropdowns

3. **Screen Reader Support**:
   - Semantic HTML (nav, main, aside, section, article)
   - ARIA labels for icon-only buttons
   - ARIA live regions for dynamic content (toast, loading states)
   - Alt text for all images
   - Form labels associated with inputs

4. **Focus Management**:
   - Focus trap in modals
   - Return focus after modal close
   - Skip to main content link

5. **Form Accessibility**:
   - Label + input association
   - Error messages with aria-describedby
   - Required field indicators
   - Clear error states

**Recommended ARIA Attributes**:
```html
<!-- Navigation -->
<nav aria-label="Main navigation">
  <button aria-current="page">Dashboard</button>
</nav>

<!-- Search -->
<input 
  type="search" 
  aria-label="Search children by name or ID"
  placeholder="Cari"
/>

<!-- Icon Button -->
<button aria-label="Notifications">
  <icon name="bell" aria-hidden="true" />
</button>

<!-- Status Badge -->
<span role="status" aria-label="Nutritional status: Good">
  Baik
</span>

<!-- Toast -->
<div role="alert" aria-live="polite">
  Balita berhasil ditambahkan
</div>
```

### 7.7 Performance Considerations

1. **Image Optimization**:
   - Use SVG for icons
   - Lazy load images
   - Responsive images with srcset
   - WebP format with PNG fallback

2. **Code Splitting**:
   - Lazy load route components
   - Dynamic imports for heavy libraries
   - Separate vendor bundle

3. **API Optimization**:
   - Implement pagination for lists
   - Cache static data (stats, dropdowns)
   - Debounce search requests
   - Optimistic UI updates

4. **Bundle Size**:
   - Tree-shake unused code
   - Minimize CSS
   - Use production builds
   - Target: < 200KB initial JS bundle

5. **Loading States**:
   - Skeleton screens for initial load
   - Spinners for actions
   - Progressive enhancement

### 7.8 Browser Support

**Target Browsers**:
- Chrome 90+ (last 2 versions)
- Firefox 88+ (last 2 versions)
- Safari 14+ (last 2 versions)
- Edge 90+ (last 2 versions)

**Mobile**:
- iOS Safari 14+
- Chrome Mobile latest
- Android Browser latest

**Fallbacks**:
- CSS Grid with flexbox fallback
- Modern JavaScript with Babel transpilation
- Feature detection for advanced features

### 7.9 Testing Requirements

**Unit Tests**:
- Component rendering
- User interactions
- State management logic
- Utility functions

**Integration Tests**:
- API integration
- Form submissions
- Navigation flows
- Data fetching

**E2E Tests** (Critical Paths):
1. Login → Dashboard view
2. Navigate to Data Balita → View list
3. Add new child → Success notification
4. Search children → Display results
5. Filter by status → Update list

**Accessibility Tests**:
- Automated: axe-core, Lighthouse
- Manual: Keyboard navigation, screen reader testing

### 7.10 Security Considerations

1. **Authentication**:
   - JWT tokens stored in httpOnly cookies
   - Refresh token mechanism
   - Protected routes

2. **Input Validation**:
   - Client-side validation
   - Server-side validation (primary)
   - Sanitize user inputs
   - XSS prevention

3. **API Security**:
   - CORS configuration
   - Rate limiting
   - HTTPS only

4. **Data Privacy**:
   - Mask sensitive data (NIK partial display)
   - Role-based access control
   - Audit logging

---

## 8. Design Tokens (CSS Variables)

### Implementation Example

```css
:root {
  /* Colors - Primary */
  --color-primary-900: #00359E;
  --color-primary-800: #0040C1;
  --color-primary-700: #004EEB;
  --color-primary-400: #528BFF;
  --color-primary-100: #D1E0FF;
  --color-primary-50: #EFF4FF;
  --color-primary-25: #F5F8FF;

  /* Colors - Neutral */
  --color-neutral-900: #121926;
  --color-neutral-800: #202939;
  --color-neutral-600: #4B5565;
  --color-neutral-500: #697586;
  --color-neutral-200: #E3E8EF;
  --color-neutral-100: #EEF2F6;
  --color-neutral-50: #F8FAFC;
  --color-neutral-25: #FCFCFD;

  /* Colors - Success */
  --color-success-700: #087443;
  --color-success-100: #D3F8DF;

  /* Colors - Warning */
  --color-warning-700: #7F7200;
  --color-warning-100: #FFF9B5;

  /* Colors - Error */
  --color-error-900: #7A271A;
  --color-error-700: #B42318;
  --color-error-200: #FECDCA;
  --color-error-100: #FEE4E2;
  --color-error-50: #FEF3F2;

  /* Colors - Grayscale */
  --color-gray-04: #A1A1AA;
  --color-gray-03: #D4D4D8;

  /* Colors - Base */
  --color-white: #FFFFFF;

  /* Typography */
  --font-family: 'Plus Jakarta Sans', sans-serif;
  
  --font-size-h3: 34px;
  --font-size-h5: 24px;
  --font-size-h6: 20px;
  --font-size-b0: 18px;
  --font-size-b1: 16px;
  --font-size-b2: 14px;
  --font-size-b3: 12px;

  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --line-height-h3: 51px;
  --line-height-h5: 36px;
  --line-height-h6: 30px;
  --line-height-b0: 20px;
  --line-height-b1: 24px;
  --line-height-b2: 21px;
  --line-height-b3: 18px;

  /* Spacing */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --spacing-xl: 20px;
  --spacing-2xl: 28px;
  --spacing-3xl: 40px;

  /* Border Radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 99px;

  /* Shadows */
  --shadow-xs: 0px 1px 2px 0px rgba(16, 24, 40, 0.05);
  --shadow-s1: 0px 1px 1px rgba(16, 24, 40, 0.05);

  /* Layout */
  --sidebar-width: 248px;
  --header-height: 80px;
  --content-width: 1112px;
  --max-width: 1440px;

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-base: 200ms ease;
  --transition-slow: 300ms ease;
}
```

---

## 9. Clarifications and Decisions Required

### 9.1 Explicit in Figma
- Dashboard layout and statistics
- Data Balita list view
- Component styling and spacing
- Color palette and typography
- Navigation structure

### 9.2 Inferred from Design
- Hover states for interactive elements
- Form validation states
- Loading indicators
- Empty states for lists
- Modal/overlay backgrounds
- Toast animation details
- Responsive breakpoints

### 9.3 Requires Product Decisions
1. **Child Detail Page**: Not shown in design - what information should be displayed?
2. **Reports Page**: Navigation exists but page not designed
3. **Measurement Flow**: "Ukur Sekarang" page not shown
4. **User Profile**: No user menu or profile page shown
5. **Authentication**: Login/logout flows not designed
6. **Pagination**: Visual design for pagination controls
7. **Bulk Actions**: Delete, export, or bulk edit functionality?
8. **Notifications**: Notification center/inbox design
9. **Responsive Mobile**: Mobile layout not provided
10. **Print Views**: Report print layouts
11. **Data Export**: Export formats and UI
12. **Permissions**: Role-based feature visibility

---

## 10. Development Checklist

### Phase 1: Setup & Foundation
- [ ] Initialize project with chosen framework
- [ ] Install Plus Jakarta Sans font
- [ ] Download and organize icon assets
- [ ] Set up design token system (CSS variables)
- [ ] Configure routing
- [ ] Set up state management
- [ ] Configure API client

### Phase 2: Shared Components
- [ ] Button component (all variants)
- [ ] Input component (all variants)
- [ ] Card component
- [ ] Badge components (status, gender/age)
- [ ] Progress bar
- [ ] Toast/notification
- [ ] Icon component
- [ ] Loading states

### Phase 3: Layout Components
- [ ] Sidebar component
- [ ] Top header component
- [ ] Main layout wrapper
- [ ] Navigation system

### Phase 4: Page Implementation
- [ ] Dashboard page
  - [ ] Stats cards
  - [ ] Latest measurements section
  - [ ] Connect to API
- [ ] Data Balita page
  - [ ] Filter bar
  - [ ] Tab navigation
  - [ ] Children list
  - [ ] Pagination
- [ ] Add Child form
  - [ ] Form validation
  - [ ] Multi-step flow (if applicable)
  - [ ] Success handling

### Phase 5: Interactions & Polish
- [ ] Hover states
- [ ] Focus states
- [ ] Transitions and animations
- [ ] Loading states
- [ ] Empty states
- [ ] Error handling

### Phase 6: Accessibility
- [ ] Semantic HTML
- [ ] ARIA attributes
- [ ] Keyboard navigation
- [ ] Screen reader testing
- [ ] Color contrast verification

### Phase 7: Testing
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests
- [ ] Accessibility audit
- [ ] Cross-browser testing

### Phase 8: Performance
- [ ] Code splitting
- [ ] Image optimization
- [ ] Bundle size optimization
- [ ] Lighthouse audit

---

## 11. Notes and Recommendations

### Design Consistency
- The design shows excellent consistency in spacing, colors, and typography
- All interactive elements follow consistent patterns
- Status badge system is well-defined

### Implementation Priorities
1. **High Priority**: Dashboard, Data Balita list, Sidebar navigation
2. **Medium Priority**: Add child form, Search/filter functionality
3. **Low Priority**: Reports page (not designed), Advanced features

### Potential Issues
1. **Warning Color Contrast**: The yellow "Kurang" badge (#FFF9B5 bg, #7F7200 text) may not meet WCAG AA contrast ratio. Consider darkening the text or lightening the background.
2. **Mobile Responsiveness**: No mobile design provided - will need creative interpretation
3. **Empty States**: Not shown in design - will need to design during implementation
4. **Loading States**: Not shown - will need to design during implementation

### Best Practices
1. Use semantic HTML for better accessibility
2. Implement proper error boundaries
3. Add proper loading states for all async operations
4. Implement optimistic UI updates where appropriate
5. Use proper form validation with clear error messages

### Future Enhancements
1. Dark mode support (color tokens make this easier)
2. Multi-language support (i18n)
3. Offline functionality (PWA)
4. Real-time updates (WebSocket)
5. Data visualization charts
6. PDF report generation

---

## 12. Contact and Questions

For clarifications on design intent or implementation details:
1. Review the original Figma file
2. Consult with UX/UI designer
3. Test with actual users during implementation
4. Iterate based on feedback

---

**End of Specification Document**

*This specification was generated by analyzing the SAESTU UI Design Figma file. All measurements, colors, and specifications are derived from the actual design. Implementation should follow this spec as closely as possible while making necessary adjustments for technical constraints and user experience improvements.*
