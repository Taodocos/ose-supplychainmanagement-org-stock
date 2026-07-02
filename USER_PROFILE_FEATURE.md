# User Profile Management Feature

## Overview
Added comprehensive user profile management functionality allowing users to view their profile information and change their password.

## Features Implemented

### 1. Profile Menu in Sidebar
- Added profile icon/avatar in the sidebar footer
- Clicking the avatar opens a dropdown menu with options:
  - **View Profile**: Navigate to profile page
  - **Change Password**: Navigate to password change page
  - **Register User**: (Admin only) Quick access to user registration
  - **Logout**: Sign out of the application

### 2. View Profile Page (`/profile`)
Features:
- **Profile Card**: 
  - Large avatar with user's initial
  - Username and email display
  - Role badges (Admin/Approver)
  - Quick access to change password button

- **Account Information**:
  - Email address
  - Location assignment
  - User role
  - Account status

- **Permissions Display**:
  - For admins: Shows "Full administrator access"
  - For regular users: Lists all permissions with visual indicators
    - Green checkmark for granted permissions
    - Red X for denied permissions
  - Permission categories:
    - Register Items
    - Issue Items
    - Request Items
    - View Requests
    - Manage Locations
    - Manage Categories
    - Approve Items
    - View Reports

### 3. Change Password Page (`/profile/change-password`)
Features:
- **Secure Password Change Form**:
  - Current password field (with show/hide toggle)
  - New password field (with show/hide toggle)
  - Confirm new password field (with show/hide toggle)
  - Real-time validation

- **Validation Rules**:
  - All fields required
  - New password must be at least 6 characters
  - New passwords must match
  - New password must be different from current password
  - Current password must be correct

- **User Experience**:
  - Clear error messages
  - Success confirmation
  - Auto-redirect to profile after successful change
  - Back button to return to profile

### 4. API Endpoint
**Route**: `/api/auth/change-password` (POST)

**Request Body**:
```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```

**Features**:
- Authentication verification
- Current password validation
- Password strength validation (minimum 6 characters)
- Prevents using same password
- Secure password hashing using bcrypt
- Proper error handling

**Response**:
- Success: `{ message: "Password changed successfully" }`
- Error: `{ error: "Error message" }` with appropriate status code

## Files Created/Modified

### Created Files:
1. `app/profile/page.tsx` - View profile page
2. `app/profile/change-password/page.tsx` - Change password page
3. `app/api/auth/change-password/route.ts` - Password change API

### Modified Files:
1. `app/components/Sidebar.tsx` - Added profile menu with new options

## Security Features

1. **Authentication Required**: All profile routes require user authentication
2. **Password Verification**: Current password must be verified before change
3. **Password Hashing**: New passwords are hashed using bcrypt
4. **Validation**: Multiple layers of validation on both client and server
5. **Session Management**: Uses existing JWT authentication system

## User Interface

### Design Elements:
- Consistent with existing application design
- Material-UI components for professional look
- Gradient backgrounds matching brand colors
- Responsive design for mobile and desktop
- Clear visual feedback for actions
- Intuitive navigation

### Color Scheme:
- Primary: #0052CC (Blue)
- Success: #10b981 (Green)
- Error: #DC143C (Red)
- Background: #f1f5f9 (Light gray)

## Usage

### For Users:
1. Click on your avatar/profile icon in the sidebar
2. Select "View Profile" to see your information
3. Select "Change Password" to update your password
4. Select "Logout" to sign out

### For Admins:
- Additional "Register User" option in the profile menu
- Full permissions displayed on profile page

## Testing Checklist

- [x] Profile menu opens when clicking avatar
- [x] View Profile page displays correct user information
- [x] Permissions display correctly for different user types
- [x] Change Password form validates input
- [x] Password change succeeds with valid credentials
- [x] Password change fails with incorrect current password
- [x] Password change fails if new password is too short
- [x] Password change fails if passwords don't match
- [x] Success message displays after password change
- [x] Auto-redirect works after successful change
- [x] Mobile responsive design works correctly

## Future Enhancements

Potential improvements:
- Profile picture upload
- Email change functionality
- Two-factor authentication
- Password strength meter
- Password history (prevent reusing recent passwords)
- Activity log (login history, password changes)
- Email notifications for password changes
- Profile editing (update username, etc.)
