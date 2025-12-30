# Employee Location Management System

A React-based web application for managing employee locations and work sites using interactive Google Maps. This tool helps coordinate security personnel across multiple locations with advanced filtering, search, and distance calculation features.

## Features

### 🗺️ Interactive Map
- **Google Maps Integration**: View and manage locations on an interactive map
- **Click-to-Add**: Add new locations by clicking anywhere on the map
- **Pin Customization**: Color-coded location pins with custom names and descriptions
- **Drag-and-Zoom**: Smooth map navigation with touch and mouse support

### 📍 Location Management
- **Add Locations**: Multiple ways to add locations (map click, address search, manual entry)
- **Edit Details**: Inline editing of location names, addresses, and descriptions
- **Color Coding**: Organize locations by color (Blue, Red, Green, Yellow, Purple)
- **Hide/Show**: Toggle visibility of individual or all location pins
- **Geocoding**: Automatic address validation and coordinate conversion

### 👥 Employee Management
- **Employee Database**: Manage employee contact information and schedules
- **Work Hours Tracking**: Track scheduled hours for current and next week
- **Status Management**: Monitor employee status (Active, Expired CNESST/Doorman, Terminated)
- **Address Geocoding**: Convert employee addresses to map coordinates

### 🔍 Advanced Filtering & Search
- **Location Filters**:
  - Filter by pin color
  - Text search by name or address
- **Employee Filters**:
  - Filter by hours scheduled (this week/next week)
  - Quick filters: 40+ hours or <40 hours
  - Custom hour ranges (min/max)
  - Filter by employment status
  - Text search by employee name

### 📏 Distance Features
- **Closest Employees**: Find the nearest employees to any location
- **Filter-Aware**: Respects active employee filters when calculating distance
- **Draggable Menu**: Floating menu showing closest employees with distances
- **Remove from List**: Refills with next closest employee when one is removed

### 🎨 User Interface
- **Resizable Sidebar**: Adjust sidebar width by dragging the edge
- **Collapsible Panels**: Hide/show sidebar for maximum map viewing area
- **Tab Navigation**: Switch between Locations and Employees views
- **Inline Editing**: Edit data directly without opening separate forms
- **Responsive Design**: Adapts to different screen sizes

## Technology Stack

- **React 19**: Modern React with hooks
- **Vite**: Fast build tool and dev server
- **Google Maps API**: Interactive mapping via `@react-google-maps/api`
- **Nominatim API**: Free geocoding service (OpenStreetMap)
- **ESLint**: Code quality and consistency

## Prerequisites

- Node.js 16+ and npm
- Google Maps API Key (see setup instructions below)

## Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/my-react-app.git
   cd my-react-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up Google Maps API Key**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Enable the **Maps JavaScript API**
   - Create credentials (API Key)
   - Copy your API key

4. **Configure the API Key**:
   
   Edit `src/google-maps-config.js` and replace with your API key:
   ```javascript
   export const GOOGLE_MAPS_API_KEY = "YOUR_API_KEY_HERE";
   ```

   **Important**: For production, use environment variables instead:
   - Create a `.env` file in the project root
   - Add: `VITE_GOOGLE_MAPS_API_KEY=your_api_key_here`
   - Update `google-maps-config.js` to use: `import.meta.env.VITE_GOOGLE_MAPS_API_KEY`

## Usage

### Development Mode

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
```

The optimized files will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## How to Use

### Adding Locations
1. Click the **+** button in the top-right corner
2. Enter an address in the search bubble
3. Or click anywhere on the map to add a pin

### Managing Locations
1. Click on a location in the sidebar to focus it on the map
2. Click the **edit icon** to modify name, address, description, or color
3. Use the **eye icon** to hide/show the pin on the map
4. Use the **building icon** to find closest employees to that location

### Finding Closest Employees
1. Click the building/organization icon next to any location
2. Enter how many employees you want to see (e.g., 3)
3. The system finds the closest employees respecting any active filters
4. Remove employees from the list to automatically refill with the next closest

### Filtering Employees
1. Click the **Employees** tab
2. Click the **Employees** header to expand filters
3. Set hour ranges, quick filters (40+/<40), or status filters
4. Filtered employees appear in the list and are used for distance calculations

### Hiding All Locations
- Click the **pin icon** button in the map controls (top-right)
- All location pins will hide from the map
- Click again to show all locations

### Showing All Employees
- Click the **eye icon** button in the map controls
- All employee pins (respecting filters) will appear on the map
- Click again to hide all employee pins

## Project Structure

```
my-react-app/
├── src/
│   ├── components/          # React components
│   │   ├── Sidebar.jsx      # Main sidebar with tabs and lists
│   │   ├── AddAddressBubble.jsx  # Location search widget
│   │   ├── DraggableEmployeeForm.jsx
│   │   ├── DraggableClosestEmployeesMenu.jsx
│   │   └── MapComponent.jsx
│   ├── hooks/               # Custom React hooks
│   │   ├── useClosestEmployees.js
│   │   ├── useEmployeeMap.js
│   │   ├── useEmployeeState.js
│   │   ├── useMapControls.js
│   │   ├── useMapState.js
│   │   ├── usePinEditing.js
│   │   └── useSidebarState.js
│   ├── utils/               # Utility functions
│   │   ├── geocoding.js     # Geocoding API calls
│   │   ├── mapBounds.js
│   │   ├── mapIcons.js      # Map marker icons
│   │   └── postalCode.js
│   ├── data/
│   │   └── initialData.js   # Sample data
│   ├── styles/
│   │   ├── components.js    # Component styles
│   │   └── theme.js
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # Entry point
│   └── google-maps-config.js  # API configuration
├── public/                  # Static assets
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Security Note

**Never commit your Google Maps API Key to version control!**

- The `google-maps-config.js` file is tracked for demonstration purposes
- For production: use environment variables (`.env` file)
- Add `.env` to `.gitignore` (already included)
- Consider restricting your API key to specific domains/IPs in Google Cloud Console

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- Google Maps JavaScript API for mapping functionality
- Nominatim/OpenStreetMap for geocoding services
- React team for the amazing framework
- Vite team for the blazing-fast build tool

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
