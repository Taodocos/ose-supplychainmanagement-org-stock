'use client';

import {
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import {
  AccountCircle as AccountCircleIcon,
  Lock as LockIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Header() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
      }
    } catch (err) {
      console.error('Failed to fetch user:', err);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      router.push('/auth/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  if (!currentUser) return null;

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        right: 0,
        left: { xs: 0, md: '260px' },
        height: 64,
        bgcolor: 'white',
        borderBottom: '1px solid #e5e7eb',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        px: 3,
        zIndex: 1000,
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        {/* User Info */}
        <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
            {currentUser.username}
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b' }}>
            {currentUser.isAdmin ? 'Administrator' : currentUser.isApprover ? 'Approver' : 'User'}
          </Typography>
        </Box>

        {/* Profile Avatar Button */}
        <IconButton
          onClick={handleMenuOpen}
          sx={{
            p: 0,
            '&:hover': {
              transform: 'scale(1.05)',
            },
            transition: 'transform 0.2s ease',
          }}
        >
          <Avatar
            sx={{
              width: 40,
              height: 40,
              background: 'linear-gradient(135deg, #0052CC 0%, #003D99 100%)',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
            }}
          >
            {currentUser.username.charAt(0).toUpperCase()}
          </Avatar>
        </IconButton>
      </Box>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            mt: 1.5,
            minWidth: 220,
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            border: '1px solid #e5e7eb',
          },
        }}
      >
        {/* User Info in Menu */}
        <Box sx={{ px: 2, py: 1.5, borderBottom: '1px solid #e5e7eb' }}>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
            {currentUser.username}
          </Typography>
          <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>
            {currentUser.email}
          </Typography>
          <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
            {currentUser.isAdmin && (
              <Chip label="Admin" size="small" color="error" sx={{ height: 20, fontSize: '0.7rem' }} />
            )}
            {currentUser.isApprover && (
              <Chip label="Approver" size="small" color="success" sx={{ height: 20, fontSize: '0.7rem' }} />
            )}
          </Box>
        </Box>

        {/* Menu Items */}
        <MenuItem
          onClick={() => {
            router.push('/profile');
            handleMenuClose();
          }}
          sx={{
            py: 1.5,
            '&:hover': {
              bgcolor: '#f1f5f9',
            },
          }}
        >
          <AccountCircleIcon sx={{ mr: 2, fontSize: 20, color: '#0052CC' }} />
          <Typography variant="body2">View Profile</Typography>
        </MenuItem>

        <MenuItem
          onClick={() => {
            router.push('/profile/change-password');
            handleMenuClose();
          }}
          sx={{
            py: 1.5,
            '&:hover': {
              bgcolor: '#f1f5f9',
            },
          }}
        >
          <LockIcon sx={{ mr: 2, fontSize: 20, color: '#0052CC' }} />
          <Typography variant="body2">Change Password</Typography>
        </MenuItem>

        <Divider sx={{ my: 0.5 }} />

        <MenuItem
          onClick={() => {
            handleLogout();
            handleMenuClose();
          }}
          sx={{
            py: 1.5,
            color: '#ef4444',
            '&:hover': {
              bgcolor: '#fef2f2',
            },
          }}
        >
          <LogoutIcon sx={{ mr: 2, fontSize: 20 }} />
          <Typography variant="body2">Logout</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
