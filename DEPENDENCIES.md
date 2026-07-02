# Project Dependencies Documentation

## Overview
This document lists all dependencies required for the Stock Management System project.

## Production Dependencies

### UI & Styling
- **@emotion/react** (^11.14.0) - CSS-in-JS library for styling
- **@emotion/styled** (^11.14.1) - Styled components for Emotion
- **@mui/material** (^7.3.6) - Material-UI component library
- **@mui/icons-material** (^7.3.6) - Material-UI icons
- **@mui/x-data-grid** (^7.3.0) - Advanced data grid component

### Framework & Core
- **next** (^16.1.6) - React framework for production
- **react** (19.2.1) - React library
- **react-dom** (19.2.1) - React DOM rendering

### Data & State Management
- **recharts** (^3.7.0) - Charting library for data visualization
- **chart.js** (^4.4.1) - JavaScript charting library
- **react-hook-form** (^7.51.3) - Performant form validation library

### Backend & Database
- **mongoose** (^8.23.0) - MongoDB object modeling
- **bcryptjs** (^2.4.3) - Password hashing library
- **jsonwebtoken** (^9.0.2) - JWT token generation and verification

### Utilities
- **axios** (^1.7.7) - HTTP client for API requests
- **date-fns** (^3.3.1) - Modern date utility library
- **dotenv** (^16.4.5) - Environment variable management
- **xlsx** (^0.18.5) - Excel file parsing and generation

## Development Dependencies

### Type Definitions
- **@types/node** (^20) - Node.js type definitions
- **@types/react** (^19) - React type definitions
- **@types/react-dom** (^19) - React DOM type definitions
- **@types/bcryptjs** (^2.4.6) - bcryptjs type definitions
- **@types/jsonwebtoken** (^9.0.5) - JWT type definitions

### Build & Linting
- **typescript** (^5.9.3) - TypeScript compiler
- **eslint** (^9) - JavaScript linter
- **eslint-config-next** (^16.1.6) - ESLint configuration for Next.js

### Styling
- **tailwindcss** (^4) - Utility-first CSS framework
- **@tailwindcss/postcss** (^4) - PostCSS plugin for Tailwind

## Installation

To install all dependencies, run:

```bash
npm install
```

To install a specific package:

```bash
npm install <package-name>
```

To update all packages:

```bash
npm update
```

## Key Features Enabled by Dependencies

### Excel/CSV Import
- **xlsx** - Enables importing Excel files (.xlsx, .xls) and CSV files

### Authentication
- **bcryptjs** - Secure password hashing
- **jsonwebtoken** - JWT-based authentication

### Database
- **mongoose** - MongoDB connection and schema management

### UI Components
- **@mui/material** - Professional Material Design components
- **recharts** - Data visualization charts

### Form Handling
- **react-hook-form** - Efficient form validation and management

### HTTP Requests
- **axios** - Making API calls to backend

### Date Handling
- **date-fns** - Date manipulation and formatting

## Troubleshooting

### Module Not Found Errors
If you get "Module not found" errors:
1. Run `npm install` to ensure all dependencies are installed
2. Delete `node_modules` folder and `package-lock.json`
3. Run `npm install` again

### Build Errors
If build fails:
1. Run `npm run lint` to check for linting errors
2. Run `npm run build` to see detailed build errors
3. Check that all imports are correct

### Version Conflicts
If you encounter version conflicts:
1. Run `npm audit` to see vulnerabilities
2. Run `npm audit fix` to auto-fix issues
3. Run `npm audit fix --force` for breaking changes (use with caution)

## Scripts

Available npm scripts:

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run ESLint
npm run create-admin     # Create admin user
npm run seed-locations   # Seed locations data
npm run seed-categories  # Seed categories data
```

## Node Version

Recommended Node.js version: **v20.15.1 or higher**

Current project uses Node.js v20.15.1 with npm 10.9.1

