# OSE Smart Supply Chain Management System

## Project Overview

**OSE Smart Supply Chain Management System** is a comprehensive, role-based web application designed to streamline inventory management, item requisition, and supply chain operations. Built with modern technologies, the system provides real-time tracking of medical supplies, equipment, and consumables across multiple warehouse locations with an intuitive dashboard and powerful reporting capabilities.

## Core Purpose

The system addresses the need for efficient supply chain management in organizations (particularly healthcare facilities) by providing centralized control over inventory, automated alerts for expiring items and low stock levels, and a structured approval workflow for item distribution.

---

## Key Features

### 1. **Dashboard & Analytics**
- Real-time overview of inventory metrics
- Stock status indicators (In Stock, Low Stock, Out of Stock)
- Location-based filtering for non-admin users
- Quick access to key statistics:
  - Total items registered
  - Total quantity in stock
  - Total inventory value
  - Low stock alerts
  - Expiry alerts
  - Stock alerts (combined low stock + out of stock)

### 2. **Inventory Management**
- **Item Registration**: Add new items with detailed information (category, quantity, price, supplier, expiry date)
- **Bulk Import**: Support for CSV and Excel file imports with intelligent category matching
- **Item Edit/Delete**: Modify or remove existing inventory records
- **Stock Tracking**: Real-time quantity monitoring across locations
- **Item Details**: Comprehensive information including unit price, total value, manufacturer info, batch numbers

### 3. **Multi-Location Support**
- Register and manage multiple warehouse locations
- Location-based access control for regular users
- Admin users can view/manage all locations
- Non-admin users restricted to their assigned location
- Warehouse validation for import operations

### 4. **Advanced Reporting**
- **Issued Items Report**: Track all distributed items with approval status
- **Registered Items Report**: View all inventory with filtering and search
- **Expiry Alerts Report**: Monitor items approaching expiration dates
- **Low Stock Alerts Report**: Identify items below minimum threshold
- **Export to CSV**: Download report data for external analysis

### 5. **Item Request & Approval Workflow**
- **Request Submission**: Users request items needed for operations
- **Admin Auto-Approval**: Admin requests auto-approved and issued
- **Request Status Tracking**: Monitor approval status (Unseen, Approved, Rejected)
- **Department Management**: Categorize requests by department
- **Patient Type Tracking**: Optional fields for healthcare-specific data (number of patients, type of patient)

### 6. **Item Issuance System**
- **Issue Items**: Record distribution of inventory to departments/individuals
- **Approval Workflow**: Items require approver verification before confirmation
- **Approver Dashboard**: Dedicated interface for approvers to review pending issues
- **Approval Status**: Pending, Approved, or Rejected with rejection reasons
- **Issue Tracking**: Maintain complete audit trail of all distributions

### 7. **Role-Based Access Control**
Three distinct user roles with different permissions:

#### **Admin**
- Full system access and control
- Register new users
- Create/edit locations and categories
- Manage all inventory across locations
- Auto-approval of their own requests
- View all data globally
- No location restrictions

#### **Approver**
- Review and approve/reject issued items
- Location-specific approval authority
- Dashboard showing pending approvals
- Cannot create inventory

#### **Regular User**
- Request items from inventory
- Issue items (with approval needed)
- View only their location's inventory
- Limited to assigned warehouse location
- Cannot modify categories or locations

### 8. **User Management**
- **User Registration**: Admin-only user creation
- **Profile Management**: View and edit user information
- **Password Management**: Secure password change functionality
- **Location Assignment**: Assign users to specific warehouses
- **Role Assignment**: Set user roles (Admin, Approver, Regular User)

### 9. **Category Management**
- Create and organize item categories
- Auto-generate unique item IDs based on category codes
- Category-based reporting and filtering
- Code-based identification system

### 10. **Security Features**
- Authentication and authorization system
- Session-based authentication with secure cookies
- Role-based access control (RBAC)
- Location-based data isolation
- Warehouse validation (admin users only)
- Secure password hashing
- Input validation and sanitization

---

## Technology Stack

### Frontend
- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **Material-UI (MUI)** - Component library with theming
- **Tailwind CSS** - Utility-first styling
- **TypeScript** - Type-safe development

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Node.js** - Runtime environment

### Database
- **MongoDB** - NoSQL document database
- **Mongoose** - ODM (Object Data Modeling)

### File Handling
- **XLSX** - Excel file import support
- **CSV Parsing** - Built-in CSV support

---

## Data Models

### Item Model
```
- itemId (unique)
- itemName
- category
- quantity
- initialQuantity (total registered)
- unitMeasurement
- unitPrice
- totalPrice
- status (In Stock, Low Stock, Out of Stock)
- warehouseName
- expiryDate
- purchaseDate
- manufacturerInfo
- batchNumber
- recordedBy
```

### User Model
```
- username
- email
- password (hashed)
- location
- isAdmin
- isApprover
- createdAt
```

### Location Model
```
- name (e.g., JIMMA, ADDIS)
- code (e.g., JIM, ADD)
- description
```

### Category Model
```
- name
- code (used for item ID generation)
- description
```

### IssuedItem Model
```
- itemCode
- itemName
- issuedQuantity
- issuedTo
- issueDate
- purpose
- issuedBy
- approvedBy
- approvalStatus (Pending, Approved, Rejected)
- rejectionReason
```

### ItemRequest Model
```
- itemId
- itemName
- requestedQuantity
- requestedBy
- department
- useFor
- status (Unseen, Approved, Rejected)
```

---

## API Endpoints Overview

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (admin only)
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password

### Items
- `GET /api/items` - List items (location-filtered for non-admins)
- `POST /api/items` - Create item (with warehouse validation for admins)
- `GET /api/items/all` - Get all items (for ID generation)
- `GET /api/items/available` - Get available items for issuance
- `GET /api/items/low-stock` - Get low stock items
- `GET /api/items/expiring` - Get expiring items

### Locations
- `GET /api/locations` - List all locations
- `POST /api/locations` - Create location
- `PUT /api/locations/[id]` - Update location
- `DELETE /api/locations/[id]` - Delete location

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `PUT /api/categories/[id]` - Update category

### Statistics
- `GET /api/stats` - Get dashboard statistics
- `GET /api/stats/by-location` - Get location-based statistics

### Issues (Item Distribution)
- `GET /api/issues` - List issued items
- `POST /api/issues` - Issue an item
- `PUT /api/issues/[id]` - Update issued item

### Requests (Item Requisition)
- `GET /api/requests` - List requests
- `POST /api/requests` - Submit request

### Approvals
- `GET /api/approvals/pending` - Get pending approvals
- `PUT /api/approvals/[id]` - Approve/reject item

---

## User Interface Structure

### Main Navigation
- **Sidebar** - Primary navigation menu (responsive, collapsible on mobile)
- **Header** - User profile menu, location indicator, logout

### Key Pages
- `/dashboard` - Main dashboard with statistics and alerts
- `/forms/newItem` - Item registration and bulk import
- `/forms/issueItem` - Issue items to users/departments
- `/forms/requestItem` - Request items
- `/reports/issued` - Issued items report
- `/reports/registered` - Registered items report
- `/reports/expiryAlerts` - Expiry alerts report
- `/reports/lowStock` - Low stock alerts report
- `/approver/dashboard` - Approver review interface
- `/admin/users` - User management
- `/admin/locations` - Location management
- `/admin/categories` - Category management
- `/profile` - User profile
- `/profile/change-password` - Password management

---

## Key Business Logic

### Item ID Generation
- Format: `[CATEGORY_CODE]-[SEQ_NUMBER]-[YYYYMMDD]-[WAREHOUSE_CODE]`
- Example: `MED-001-20250620-JIM`
- Ensures uniqueness across imports and timestamps

### Low Stock Determination
- Items with quantity below defined threshold
- Monitored in real-time
- Alert badges on dashboard

### Expiry Tracking
- Items within expiration alert window
- Color-coded status indicators
- Dedicated alert reports

### Location-Based Access
- Non-admin users: See only their location data
- Admin users: See all locations
- Import validation uses location assignment

### Approval Workflow
- Items issued as "Pending"
- Approver must review and approve/reject
- Rejection includes reason tracking
- Cannot modify approved/rejected items

---

## Quality & UX Features

### Visual Feedback
- Real-time success/error messages (8-12 second display duration)
- Color-coded status indicators
- Progress tracking for bulk operations
- Loading states and spinners

### Search & Filter
- Full-text search across listings
- Location-based filtering
- Status-based filtering
- Date range filtering

### Data Management
- Pagination for large datasets
- Bulk import with detailed error reporting
- CSV export functionality
- Edit/delete capabilities

### Responsive Design
- Mobile-first approach
- Tablet optimization
- Desktop-optimized dashboards
- Adaptive layouts

---

## Security Considerations

### Authentication
- Secure session management
- Password hashing with salt
- JWT-based authorization (future enhancement)

### Authorization
- Role-based access control
- Location-based data isolation
- Admin validation for warehouse imports
- Endpoint-level permission checks

### Data Validation
- Input sanitization
- Required field validation
- Type checking
- File upload validation (CSV/Excel)

### Vulnerability Management
- XLSX library usage documented with risk assessment
- Authenticated file uploads only
- No direct file execution

---

## Development & Deployment

### Build & Run
```bash
npm install          # Install dependencies
npm run dev          # Development server
npm run build        # Production build
npm start            # Start production server
```

### Environment Setup
- MongoDB connection string
- Application port configuration
- Session secrets

### Database
- MongoDB collections auto-created via Mongoose
- Initial data seeding available
- Location and category seed scripts provided

---

## Future Enhancements

- Advanced analytics and reporting
- Mobile app version
- Barcode/QR code scanning
- Automated low stock ordering
- Multi-language support
- Email notifications
- API documentation (Swagger/OpenAPI)
- Audit logs for all operations
- Inventory forecasting

---

## Documentation Files

- `USER_MANUAL.md` - Complete user guide for all roles
- `VULNERABILITY_ASSESSMENT.md` - Security risk documentation
- `DEPENDENCIES.md` - Detailed dependency list
- `MESSAGE_DURATION_UPDATE.md` - UI message display changes

---

## Project Stats

- **Total Pages**: 16+
- **API Endpoints**: 25+
- **Database Models**: 6
- **User Roles**: 3
- **Supported File Formats**: CSV, XLSX
- **Responsive Breakpoints**: 4 (xs, sm, md, lg)

---

## Contact & Support

This system is designed for organizational supply chain operations, particularly suited for healthcare facilities, warehouses, and logistics centers requiring centralized inventory management with role-based access control and automated workflows.
