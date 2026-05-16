# File Management System - Frontend Documentation

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your API URL (should match backend URL).

3. **Start Development Server**
   ```bash
   npm start
   ```
   Application will open on `http://localhost:3000`

4. **Build for Production**
   ```bash
   npm run build
   ```

### Project Structure

```
frontend/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable components
│   │   ├── Header.js
│   │   ├── Sidebar.js
│   │   ├── Modal.js
│   │   ├── Input.js
│   │   └── ...
│   ├── pages/          # Page components
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── AdminDashboard.js
│   │   ├── UserDashboard.js
│   │   └── ...
│   ├── services/       # API services
│   │   ├── api.js
│   │   └── apiService.js
│   ├── context/        # React Context
│   │   └── AuthContext.js
│   ├── hooks/          # Custom hooks
│   │   └── useAuth.js
│   ├── styles/         # CSS files
│   ├── App.js          # Main component
│   └── index.js        # Entry point
├── package.json
├── tailwind.config.js
└── README.md
```

### Features

- **Authentication**: Secure login and registration
- **Dashboard**: Analytics and overview for both admin and users
- **File Upload**: Drag-and-drop file upload support
- **Requirements Management**: View and manage document requirements
- **Upload Tracking**: Track file upload status and history
- **Notifications**: Real-time notifications for file actions
- **Responsive Design**: Mobile-friendly interface
- **Modern UI**: Clean, professional design with Tailwind CSS

### Components

#### Header
- Navigation header with user info and notifications
- Logout functionality
- Responsive menu toggle

#### Sidebar
- Navigation menu
- Role-based menu items (Admin/User)
- Active route highlighting
- Mobile-friendly with overlay

#### Dashboard Cards
- Statistics display
- Upload progress tracking
- Requirement status overview

#### File Upload Modal
- Drag-and-drop upload area
- File selection
- Upload progress indication

#### Authentication
- Secure login page
- User registration with validation
- Password confirmation
- Email validation

### API Integration

The frontend communicates with the backend through the `apiService.js` module which provides:

- `authService`: Authentication endpoints
- `requirementService`: Requirement management
- `uploadService`: File upload and download
- `dashboardService`: Dashboard data

All requests automatically include JWT token in headers when available.

### State Management

Uses React Context API for:
- User authentication state
- Token management
- User data persistence

### Styling

- **Tailwind CSS**: Utility-first CSS framework
- **React Icons**: Icon library
- **Custom CSS**: Additional custom styles in `styles/` folder

### Development Tips

1. **Environment Variables**
   - Copy `.env.example` to `.env`
   - Update `REACT_APP_API_URL` to your backend URL

2. **Hot Reload**
   - Changes automatically reload in development

3. **Debugging**
   - Browser DevTools for React component inspection
   - Network tab for API calls

4. **Build Optimization**
   - Production build creates optimized bundles
   - Use `npm run build` for deployment

### Deployment

1. **Build**
   ```bash
   npm run build
   ```

2. **Deploy to Hosting**
   - Upload `build/` folder contents to your hosting
   - Configure web server to redirect to `index.html` for SPA routing

3. **Environment Configuration**
   - Update `REACT_APP_API_URL` in `.env` to production backend URL

### Troubleshooting

#### CORS Issues
- Ensure backend has CORS enabled
- Check `REACT_APP_API_URL` is correct

#### 401 Unauthorized
- Token may have expired
- Clear localStorage and login again
- Check backend JWT configuration

#### API Calls Failing
- Verify backend server is running
- Check network tab in browser DevTools
- Ensure correct API endpoints

### Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Support

For issues or questions, please contact the development team.
