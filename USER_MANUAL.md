# OSE Smart Supply Chain Management System - User Manual

## Table of Contents
1. [System Overview](#system-overview)
2. [Getting Started - Login](#getting-started---login)
3. [Admin Role Guide](#admin-role-guide)
4. [Approver Role Guide](#approver-role-guide)
5. [Regular User Guide](#regular-user-guide)
6. [Common Features](#common-features)

---

## System Overview

The OSE Smart Supply Chain Management System is designed to manage inventory, track item issuance, handle requests, and monitor stock alerts across multiple locations. The system has three main user roles:

- **Admin**: Full system access, manages users, locations, categories, and oversees all operations
- **Approver**: Reviews and approves item issuance requests
- **Regular User**: Registers items, requests items, and issues items within their assigned location

---

## Getting Started - Login

### Step 1: Access the System
1. Open your web browser and navigate to the system URL (e.g., `http://localhost:3000`)
2. You will be directed to the login page automatically if not authenticated

**[Screenshot: Login Page]**
- Shows the login form with username and password fields
- OSE logo and system title visible
- Login button prominently displayed

### Step 2: Enter Credentials
1. Enter your **Username** in the username field
2. Enter your **Password** in the password field
3. Click the **Login** button

### Step 3: Successful Login
- Upon successful login, you will be redirected to your dashboard
- Your role determines which features and pages you can access
- Your location will be displayed in the top-right corner (if applicable)

**[Screenshot: Dashboard After Login]**
- Shows the main dashboard with all stat cards
- Location indicator in top-right corner
- Sidebar menu on the left with navigation options

### Step 4: Profile Access
- Click the **profile icon** in the top-right corner to access:
  - **View Profile**: See your user information and permissions
  - **Change Password**: Update your login password
  - **Logout**: Exit the system securely

**[Screenshot: Profile Menu Dropdown]**
- Shows the dropdown menu with three options
- Profile icon highlighted in the header
- User name displayed in the menu

---

## Admin Role Guide

Admins have complete control over the system and can access all features. Here's what you can do:

### Dashboard Overview
After login, the Admin Dashboard displays:
- **Total Items at Stock**: Total number of items registered in the system
- **Total Quantity**: Sum of all item quantities across all locations
- **Stock Value**: Total monetary value of all inventory
- **Low Stock Alerts**: Items running low on stock
- **Out of Stock Items**: Items completely unavailable
- **Total Issues**: Number of items issued
- **Pending Approvals**: Items awaiting approval
- **Total Issued Value**: Monetary value of issued items

**[Screenshot: Admin Dashboard - Top Section]**
- Shows the four main stat cards (Total Items, Total Quantity, Stock Value, Low Stock Alerts)
- Each card displays a large number with icon
- Color-coded cards for easy identification

**[Screenshot: Admin Dashboard - Middle Section]**
- Shows three additional stat cards (Total Issues, Pending Approvals, Total Issued Value)
- Quick action buttons for "Register New Stock" and "Issue Item"

**[Screenshot: Admin Dashboard - Charts Section]**
- Item Status Distribution pie chart (In Stock, Low Stock, Out of Stock)
- Approval Status Distribution pie chart (Pending, Approved, Rejected)
- Stock by Location bar chart
- Total Value and Quantity by Location pie charts

### 1. Register Stock (New Items)

**Path**: Dashboard → Register Stock (or sidebar → Register Stock)

#### Adding a Single Item:
1. Click the **"New Item"** button
2. Fill in **Item Information** (Step 1):
   - **Item ID**: Auto-generated based on category
   - **Item Name**: Name of the item (required)
   - **Category**: Select from dropdown (required)
   - **Description**: Optional details about the item
   - **Quantity**: Number of units (required)
   - **Unit Measurement**: Piece, Box, Kg, etc. (required)
   - **Unit Price**: Price per unit (required)
   - **Recorded By**: Person registering the item (required)

**[Screenshot: Register Item - Step 1 (Item Information)]**
- Shows the first step of the form with all fields
- Item ID field is disabled (auto-generated)
- Category dropdown showing available options
- Next button at the bottom

3. Click **Next** to proceed to **Purchase Details** (Step 2):
   - **Supplier Name**: Name of the supplier (optional)
   - **Purchase Date**: When the item was purchased
   - **Purchase Price**: Total cost of purchase (optional)

**[Screenshot: Register Item - Step 2 (Purchase Details)]**
- Shows the second step form
- Optional fields for supplier information
- Date picker for purchase date
- Previous and Next buttons

4. Click **Next** to proceed to **Storage & Location** (Step 3):
   - **Warehouse Name**: Where the item is stored (required)
   - **Location Code**: Code for the storage location
   - **Expiry Date**: When the item expires (if applicable)
   - **Manufacturer Info**: Details about manufacturer (optional)
   - **Batch Number**: Batch/lot number (optional)

**[Screenshot: Register Item - Step 3 (Storage & Location)]**
- Shows the third step form
- Warehouse dropdown selection
- Expiry date picker
- Submit button to complete registration

5. Click **Submit** to save the item

#### Bulk Import (CSV/Excel):
1. Click the **Import** button on the Register Stock page
2. Select a CSV or Excel file with the following columns:
   - itemname, category, quantity, unitprice, unitmeasurement, warehousename, expirydate, suppliername, purchasedate, manufacturerinfo, batchnumber
3. The system will:
   - Validate all required fields
   - Match categories using fuzzy matching
   - Auto-generate item IDs
   - Show import progress
   - Display success/failure summary

**[Screenshot: Register Stock - Items Table]**
- Shows list of all registered items
- Columns: Item Code, Item Name, Category, Quantity, Unit Price, Total Price, Warehouse, Status
- Search bar at the top
- Import button visible
- Action menu (⋮) for each item

**[Screenshot: Import Progress Dialog]**
- Shows progress bar during import
- Displays number of items being imported
- Shows success/failure count after completion

### 2. Issue Items

**Path**: Dashboard → Issue Item (or sidebar → Issue Item)

#### Issuing Items to Departments:
1. Click the **"Issue Item"** button
2. Select an item from the **Autocomplete dropdown** (shows available items with quantities)
3. Enter **Quantity to Issue**: Cannot exceed available quantity
4. Fill in:
   - **Issued To**: Department or person receiving the item (required)
   - **Issue Date**: Date of issuance (required)
   - **Purpose/Remark**: Reason for issuance (optional)
   - **Issued By**: Your name or identifier (required)
   - **Approved By**: Approver's name (optional)

5. Click **"Issue Item"** to submit
6. The item will be marked as pending approval

**[Screenshot: Issue Item Dialog]**
- Shows the form for issuing items
- Autocomplete field for item selection
- Quantity input field
- Department/person field
- Date picker for issue date
- Submit button

#### Viewing Issued Items:
1. The table shows all issued items with:
   - Item Code and Name
   - Issued To (department/person)
   - Quantity issued
   - Unit Price and total value
   - Issue Date
   - Issued By
   - Approval Status (Pending, Approved, Rejected)

**[Screenshot: Issue Items - Table View]**
- Shows all issued items in a table format
- Status chips showing Pending/Approved/Rejected
- Search bar for filtering
- Pagination controls
- Action menu for each item

2. Click the **menu icon** (⋮) to:
   - **View Details**: See full item information
   - **Edit**: Modify pending items only
   - **Delete**: Remove pending items only

**[Screenshot: Issue Item - Details Dialog]**
- Shows complete information about an issued item
- Print and PDF export buttons
- Approval status with date
- Rejection reason if applicable

### 3. Request Items

**Path**: Dashboard → Request Item (or sidebar → Request Item)

#### Submitting Item Requests:
1. Click the **"New Request"** button
2. Select an item from the dropdown (shows available items)
3. Enter **Requested Quantity**
4. Fill in:
   - **Department**: Your department (required)
   - **Number of Patients**: If applicable (optional)
   - **Type of Patient**: Select from dropdown (optional)
   - **Use For**: Purpose of the request (required)
   - **Issue Date**: When you need the item
   - **Date Recorded**: Today's date

5. Click **"Submit Request"**

**[Screenshot: Request Item Dialog]**
- Shows the request form
- Item autocomplete field
- Quantity input
- Department field
- Patient type dropdown
- Use for text area
- Submit button

#### Viewing Requests:
- See all requests with status (Unseen, Approved, Rejected)
- Search by Item Code, Name, or Department
- Click **View** to see full request details
- Click **Delete** to remove your own requests

**[Screenshot: Request Items - Table View]**
- Shows all requests in table format
- Status chips with color coding
- Search functionality
- View and Delete action buttons

### 4. Manage Users

**Path**: Sidebar → Admin → User Management

#### Viewing Users:
1. See all system users in a table with:
   - Username and Email
   - Assigned Location
   - Role (Admin, Approver, Regular User)
   - Permissions granted

**[Screenshot: User Management - Users Table]**
- Shows all users with their details
- Role badges (Admin, Approver, User)
- Permission chips showing granted permissions
- Edit and Delete buttons for each user
- Search bar for filtering users

#### Editing User Permissions:
1. Click **Edit** on any user
2. Switch between two tabs:
   - **User Information**: Update username, email, location
   - **Permissions & Role**: 
     - Toggle **Approver** role
     - Grant/revoke permissions:
       - Can Register Items
       - Can Issue Items
       - Can Request Items
       - Can View Requests
       - Can Manage Locations
       - Can Manage Categories
       - Can Approve Items
       - Can View Reports

3. Click **Save Changes**

**[Screenshot: Edit User - User Information Tab]**
- Shows username, email, location fields
- Location dropdown selector
- Save button

**[Screenshot: Edit User - Permissions Tab]**
- Shows Approver checkbox
- Shows all permission checkboxes
- Each permission can be toggled on/off
- Save button

#### Deleting Users:
1. Click **Delete** on any user
2. Confirm the deletion (cannot be undone)

**[Screenshot: Delete User Confirmation Dialog]**
- Shows confirmation message
- User details being deleted
- Cancel and Delete buttons

### 5. Manage Locations

**Path**: Sidebar → Admin → Locations

#### Adding a Location:
1. Click the **"Add Location"** button
2. Enter:
   - **Location Name**: Name of the warehouse/location (required)
   - **Location Code**: Short code (e.g., "WH1") (required)
   - **Description**: Details about the location (optional)

3. Click **Save**

**[Screenshot: Locations - Table View]**
- Shows all locations with code and description
- Add Location button
- Edit and Delete buttons for each location

**[Screenshot: Add/Edit Location Dialog]**
- Shows form fields for location details
- Name, code, and description inputs
- Save button

#### Editing Locations:
1. Click **Edit** on any location
2. Modify the details
3. Click **Save**

#### Deleting Locations:
1. Click **Delete** on any location
2. Confirm deletion

### 6. Manage Categories

**Path**: Sidebar → Admin → Categories

#### Adding a Category:
1. Click the **"Add Category"** button
2. Enter:
   - **Category Name**: Type of item (e.g., "Medical Supplies") (required)
   - **Category Code**: Short code (e.g., "MED") (required)
   - **Description**: Details about the category (optional)

3. Click **Save**

**[Screenshot: Categories - Table View]**
- Shows all categories with code and description
- Add Category button
- Edit and Delete buttons for each category

**[Screenshot: Add/Edit Category Dialog]**
- Shows form fields for category details
- Name, code, and description inputs
- Save button

#### Editing Categories:
1. Click **Edit** on any category
2. Modify the details
3. Click **Save**

#### Deleting Categories:
1. Click **Delete** on any category
2. Confirm deletion

### 7. View Reports

**Path**: Sidebar → Reports

#### Registered Items Report:
- View all registered items with details
- Search by Item Code, Name, Category, or Warehouse
- See Unit Price and Total Value
- Export data to CSV

**[Screenshot: Registered Items Report]**
- Shows table of all registered items
- Summary cards showing totals
- Search bar
- Export CSV button
- Pagination controls

#### Issued Items Report:
- View all issued items with approval status
- Track who issued items and to whom
- See issue dates and quantities
- Export data to CSV

**[Screenshot: Issued Items Report]**
- Shows table of all issued items
- Status chips for approval status
- Summary cards
- Search functionality
- Export button

#### Expiry Alerts Report:
- Monitor items approaching expiration
- See items that are:
  - **Expired**: Past expiration date
  - **Critical**: Less than 30 days to expiry
  - **Warning**: Less than 3 months to expiry
- Export data to CSV

**[Screenshot: Expiry Alerts Report]**
- Shows summary cards (Expired, Critical, Warning, Total)
- Table with expiring items
- Status chips with color coding
- Search bar
- Export CSV button

#### Low Stock Alerts Report:
- Monitor items with low or no stock
- See items that are:
  - **Low Stock**: Running low on quantity
  - **Out of Stock**: Completely unavailable
- Export data to CSV

**[Screenshot: Low Stock Alerts Report]**
- Shows summary cards (Out of Stock, Low Stock, Total Alerts)
- Table with low stock items
- Status chips with color coding
- Search functionality
- Export CSV button

---

## Approver Role Guide

Approvers review and approve item issuance requests. Here's your workflow:

### Dashboard Overview

**Path**: Sidebar → Approver Dashboard

The Approver Dashboard shows:
- **Pending Approvals**: Items waiting for your review
- **Approved**: Items you've already approved
- **Rejected**: Items you've rejected
- **Your Location**: The location you're assigned to

**[Screenshot: Approver Dashboard]**
- Shows four stat cards (Pending Approvals, Approved, Rejected, Your Location)
- Large numbers for quick overview
- Color-coded cards for different statuses

### 1. Review Pending Approvals

#### Viewing Pending Items:
1. The table displays all pending items with:
   - Item Code and Name
   - Quantity issued
   - Issued To (department/person)
   - Issued By (who submitted)
   - Issue Date
   - Current Status

**[Screenshot: Approvals Table - Pending Items]**
- Shows all pending items in table format
- Status chips showing "Pending"
- View button for each item
- Pagination controls

2. Click **View** to see full details

#### Approving Items:
1. Click **View** on a pending item
2. Review all details in the dialog:
   - Item information
   - Quantity and unit price
   - Who issued it and to whom
   - Purpose/remarks
   - Approval status

**[Screenshot: Approval Details Dialog]**
- Shows complete item information
- Approve and Reject buttons
- All relevant details displayed

3. Click **Approve** button
4. Item status changes to "Approved"
5. The item is now officially issued

#### Rejecting Items:
1. Click **View** on a pending item
2. Click **Reject** button
3. A dialog appears asking for rejection reason

**[Screenshot: Rejection Reason Dialog]**
- Shows text area for rejection reason
- Confirm Rejection button
- Cancel button

4. Enter your reason (required)
5. Click **Confirm Rejection**
6. Item status changes to "Rejected"
7. The issuer will see the rejection reason

### 2. Track Approval History

- View all approved and rejected items in the table
- See approval dates and who approved/rejected
- Filter by status using the status chips
- Search by Item Code, Name, or Issued To

**[Screenshot: Approvals Table - All Items]**
- Shows approved and rejected items
- Status chips with different colors
- Search bar for filtering
- Pagination

### 3. Location-Based Filtering

- As an approver, you only see items from your assigned location
- Admins can see items from all locations
- This ensures location-specific oversight

---

## Regular User Guide

Regular users can register items, request items, and issue items within their assigned location.

### Dashboard Overview

After login, you see:
- **Total Items at Stock**: Items in your location
- **Total Quantity**: Total units in your location
- **Stock Value**: Total value of your location's inventory
- **Low Stock Alerts**: Items running low in your location
- **Out of Stock Items**: Unavailable items in your location
- **Total Issues**: Items issued from your location
- **Pending Approvals**: Items awaiting approval
- **Total Issued Value**: Value of issued items

All statistics are filtered to show only your location's data.

**[Screenshot: Regular User Dashboard]**
- Shows stat cards with location-filtered data
- Charts showing location-specific information
- Quick action buttons for common tasks

### 1. Register New Items

**Path**: Dashboard → Register Stock (or sidebar → Register Stock)

Follow the same steps as Admin (see Admin Guide - Register Stock section)

**Note**: You can only register items for your assigned location.

**[Screenshot: Register Item Form - User View]**
- Same as admin but warehouse is pre-selected to user's location
- Three-step form process
- Submit button

### 2. Issue Items

**Path**: Dashboard → Issue Item (or sidebar → Issue Item)

Follow the same steps as Admin (see Admin Guide - Issue Items section)

**Note**: You can only issue items from your location. Items will be marked as pending approval.

**[Screenshot: Issue Item Dialog - User View]**
- Item selection dropdown
- Quantity input
- Department field
- Submit button

### 3. Request Items

**Path**: Dashboard → Request Item (or sidebar → Request Item)

Follow the same steps as Admin (see Admin Guide - Request Items section)

**Note**: You can request items from any location, but your request will be reviewed by approvers.

**[Screenshot: Request Item Dialog - User View]**
- Item autocomplete field
- Quantity input
- Department field
- Use for text area
- Submit button

### 4. View Your Profile

**Path**: Click profile icon (top-right) → View Profile

See:
- Your username and email
- Your assigned location
- Your role and permissions
- Account creation date

**[Screenshot: User Profile Page]**
- Shows user information
- Location displayed
- Role and permissions listed
- Account details

### 5. Change Your Password

**Path**: Click profile icon (top-right) → Change Password

1. Enter your **Current Password**
2. Enter your **New Password**
3. Confirm your **New Password**
4. Click **Change Password**

**Note**: Password must be at least 8 characters and contain uppercase, lowercase, numbers, and special characters.

**[Screenshot: Change Password Form]**
- Current password field
- New password field
- Confirm password field
- Change Password button
- Password requirements displayed

### 6. View Reports

**Path**: Sidebar → Reports

You can view:
- **Registered Items**: Items registered in your location
- **Issued Items**: Items issued from your location
- **Expiry Alerts**: Expiring items in your location
- **Low Stock Alerts**: Low stock items in your location

All reports are filtered to show only your location's data.

**[Screenshot: Reports Menu]**
- Shows available report options
- Each report filtered to user's location
- Export buttons available

---

## Common Features

### Search and Filter

Most pages include search functionality:
1. Enter search term in the search box
2. Results filter in real-time
3. Search works across multiple fields (Code, Name, Category, etc.)

**[Screenshot: Search Bar Example]**
- Shows search input field
- Placeholder text showing searchable fields
- Search icon in the field

### Pagination

Tables with many items include pagination:
1. Select number of rows per page (10, 25, 50, etc.)
2. Use page navigation buttons to move between pages
3. Current page is highlighted

**[Screenshot: Pagination Controls]**
- Shows rows per page dropdown
- Page navigation buttons
- Current page indicator

### Export Data

Reports pages include export functionality:
1. Click **Export CSV** button
2. File downloads automatically with date stamp
3. File format: `report-name-YYYY-MM-DD.csv`

**[Screenshot: Export Button]**
- Shows Export CSV button in header
- Blue gradient styling
- Download icon

### Dialogs and Forms

When viewing details or editing:
1. Information appears in a modal dialog
2. Click **Close** or **Cancel** to dismiss
3. Click **Save** or **Submit** to confirm changes
4. Validation messages appear if required fields are missing

**[Screenshot: Dialog Example]**
- Shows modal dialog with form
- Close button in top-right
- Form fields with labels
- Submit/Save button at bottom

### Status Indicators

Items have different status indicators:
- **In Stock** (Green): Item is available
- **Low Stock** (Orange): Item quantity is low
- **Out of Stock** (Red): Item is unavailable
- **Pending** (Yellow): Awaiting approval
- **Approved** (Green): Approved by approver
- **Rejected** (Red): Rejected by approver

**[Screenshot: Status Chips]**
- Shows different colored status chips
- Each color represents different status
- Used in tables and dialogs

### Date Handling

- All dates use local date format
- Date pickers prevent selecting future dates for past events
- Expiry dates can be in the future

**[Screenshot: Date Picker]**
- Shows calendar date picker
- Current date highlighted
- Navigation between months

### Responsive Design

The system works on:
- Desktop computers
- Tablets
- Mobile phones
- All modern browsers (Chrome, Firefox, Safari, Edge)

**[Screenshot: Mobile View]**
- Shows system on mobile device
- Sidebar collapses to hamburger menu
- Cards stack vertically
- Touch-friendly buttons

### Sidebar Navigation

The left sidebar provides quick access to all features:
- **Dashboard**: Main overview page
- **Register Stock**: Add new items
- **Issue Item**: Issue items to departments
- **Request Item**: Submit item requests
- **Reports**: View various reports
- **Admin** (Admin only): User, Location, Category management
- **Approver Dashboard** (Approver only): Review approvals

**[Screenshot: Sidebar Menu]**
- Shows full sidebar with all menu items
- Icons for each menu item
- Current page highlighted
- Collapsible sections for Reports and Admin

### Header and Profile

The top header contains:
- System title and logo
- Location indicator (for non-admin users)
- Refresh button to reload data
- Profile icon for user menu

**[Screenshot: Header Bar]**
- Shows system title and logo
- Location chip
- Refresh button
- Profile icon with dropdown menu

---

## Troubleshooting

### Login Issues
- **Forgot Password**: Contact your system administrator
- **Account Locked**: Wait 15 minutes and try again
- **Invalid Credentials**: Check username and password spelling

**[Screenshot: Login Error Message]**
- Shows error alert with message
- Helpful guidance for resolution

### Permission Denied
- You don't have access to this feature
- Contact your admin to request permissions
- Check your assigned role and location

**[Screenshot: Permission Denied Message]**
- Shows alert indicating access denied
- Suggests contacting administrator

### Import Errors
- Ensure CSV/Excel file has correct column headers
- Check that all required fields are filled
- Verify category names match system categories
- See import error messages for specific issues

**[Screenshot: Import Error Summary]**
- Shows number of successful and failed imports
- Lists specific errors for failed rows
- Provides guidance for fixing issues

### Data Not Showing
- Refresh the page (F5 or Ctrl+R)
- Check if you have permission to view this data
- Verify your location filter is set correctly
- Clear browser cache if issues persist

---

## Best Practices

1. **Regular Password Changes**: Change your password every 90 days
2. **Accurate Data Entry**: Double-check item details before submitting
3. **Timely Approvals**: Review pending items promptly
4. **Location Accuracy**: Always select the correct warehouse/location
5. **Backup Exports**: Regularly export reports for backup
6. **Monitor Alerts**: Check expiry and low stock alerts regularly
7. **Audit Trail**: Review issued items and approvals regularly

---

## Support

For technical issues or questions:
1. Contact your system administrator
2. Check the system documentation
3. Review error messages carefully
4. Provide screenshots when reporting issues

---

**System Version**: 1.0.0  
**Last Updated**: May 2026  
**Organization**: Operation Smile Ethiopia (OSE)
