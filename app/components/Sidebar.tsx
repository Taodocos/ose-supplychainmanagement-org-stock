'use client';

import {
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Collapse,
  Avatar,
  Button,
  Menu,
  MenuItem,
  Divider,
  Drawer,
  IconButton,
  AppBar,
  Toolbar,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Dashboard as DashboardIcon,
  Inventory as StockIcon,
  Assignment as AssignmentIcon,
  Assessment as AssessmentIcon,
  Description as DescriptionIcon,
  ExpandLess,
  ExpandMore,
  Inventory2 as ReportIcon,
  Logout as LogoutIcon,
  PersonAdd as PersonAddIcon,
  Settings as SettingsIcon,
  LocationOn as LocationIcon,
  Category as CategoryIcon,
  Warning as WarningIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  AccountCircle as AccountCircleIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import Image from 'next/image';
import { useState, useEffect } from 'react';

const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  useEffect(() => {
    fetchUser();
    
    // Refetch user data every 5 seconds to get updated permissions
    const interval = setInterval(fetchUser, 5000);
    return () => clearInterval(interval);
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

  const menuItems = [
    { text: 'Dashboard', icon: DashboardIcon, path: '/dashboard', requiresPermission: null },
    { text: 'Register Stock', icon: StockIcon, path: '/forms/newItem', requiresPermission: 'canRegisterItems' },
    { text: 'Issue Item', icon: AssignmentIcon, path: '/forms/issueItem', requiresPermission: 'canIssueItems' },
    { text: 'Request Item', icon: DescriptionIcon, path: '/forms/requestItem', requiresPermission: 'canRequestItems' },
  ];

  const approverItems = (currentUser?.isApprover || currentUser?.isAdmin) ? [
    { text: 'Approvals', icon: AssessmentIcon, path: '/approver/dashboard' },
  ] : [];

  const reportItems = [
    { text: 'Registered Items', icon: DescriptionIcon, path: '/reports/registered', requiresPermission: 'canViewReports' },
    { text: 'Issued Items', icon: AssessmentIcon, path: '/reports/issued', requiresPermission: 'canViewReports' },
    { text: 'Expiry Alerts', icon: WarningIcon, path: '/reports/expiryAlerts', requiresPermission: 'canViewReports' },
    { text: 'Low Stock Alerts', icon: WarningIcon, path: '/reports/lowStock', requiresPermission: 'canViewReports' },
  ];

  const adminItems = [
    { text: 'Users', icon: PersonAddIcon, path: '/admin/users', requiresPermission: null },
    { text: 'Locations', icon: LocationIcon, path: '/admin/locations', requiresPermission: 'canManageLocations' },
    { text: 'Categories', icon: CategoryIcon, path: '/admin/categories', requiresPermission: 'canManageCategories' },
    { text: 'View Requests', icon: AssignmentIcon, path: '/admin/requests', requiresPermission: 'canViewRequests' },
  ];

  const hasPermission = (permission: string | null): boolean => {
    if (!permission) return true; // No permission required
    if (currentUser?.isAdmin) return true; // Admins have all permissions
    return currentUser?.permissions?.[permission as keyof typeof currentUser.permissions] || false;
  };

  const filterMenuItems = (items: any[]) => {
    return items.filter(item => hasPermission(item.requiresPermission));
  };

  const isActive = (path: string) => pathname === path;

  const drawerContent = (
    <Box
      sx={{
        width: 260,
        height: '100%',
        background: 'linear-gradient(180deg, #0052CC 0%, #003D99 100%)',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      {/* Logo */}
      <Box sx={{ p: 3, pb: 2, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
          <Image
            src="/OSE.png"
            alt="Operation Smile"
            width={310}
            height={160}
            style={{ objectFit: 'contain' }}
          />
        </Box>
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, px: 2, py: 1 }}>
        <Typography variant="overline" sx={{ color: '#94a3b8', px: 1.5, fontSize: '0.65rem', letterSpacing: '1px' }}>
          Main Menu
        </Typography>
        
        <List sx={{ mt: 1 }}>
          {filterMenuItems(menuItems).map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <ListItem
                key={item.text}
                component={Link}
                href={item.path}
                onClick={() => isMobile && setMobileOpen(false)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  py: 1.2,
                  px: 1.5,
                  color: active ? '#fff' : '#94a3b8',
                  background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'transparent',
                  boxShadow: active ? '0 4px 15px rgba(79, 108, 255, 0.3)' : 'none',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'rgba(255,255,255,0.08)',
                    color: '#fff',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                  <Icon sx={{ fontSize: 20 }} />
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: active ? 600 : 400 } } }}
                />
              </ListItem>
            );
          })}
        </List>

        <Typography variant="overline" sx={{ color: '#94a3b8', px: 1.5, fontSize: '0.65rem', letterSpacing: '1px', mt: 3, display: 'block' }}>
          Reports
        </Typography>

        <List sx={{ mt: 1 }}>
          <ListItem
            component="div"
            onClick={() => setReportsOpen(!reportsOpen)}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              py: 1.2,
              px: 1.5,
              color: '#94a3b8',
              cursor: 'pointer',
              '&:hover': { background: 'rgba(255,255,255,0.08)', color: '#fff' },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
              <ReportIcon sx={{ fontSize: 20 }} />
            </ListItemIcon>
            <ListItemText primary="Reports" slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: 500 } } }} />
            {reportsOpen ? <ExpandLess sx={{ fontSize: 18 }} /> : <ExpandMore sx={{ fontSize: 18 }} />}
          </ListItem>

          <Collapse in={reportsOpen} timeout="auto">
            <List disablePadding sx={{ pl: 2 }}>
              {filterMenuItems(reportItems).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <ListItem
                    key={item.text}
                    component={Link}
                    href={item.path}
                    onClick={() => isMobile && setMobileOpen(false)}
                    sx={{
                      borderRadius: 2,
                      mb: 0.5,
                      py: 1,
                      px: 1.5,
                      color: active ? '#4f6cff' : '#64748b',
                      background: active ? 'rgba(79, 108, 255, 0.15)' : 'transparent',
                      borderLeft: active ? '2px solid #4f6cff' : '2px solid transparent',
                      '&:hover': { background: 'rgba(79, 108, 255, 0.15)', color: '#4f6cff' },
                    }}
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 32 }}>
                      <Icon sx={{ fontSize: 18 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      slotProps={{ primary: { sx: { fontSize: '0.8rem', fontWeight: active ? 600 : 400 } } }}
                    />
                  </ListItem>
                );
              })}
            </List>
          </Collapse>
        </List>

        {(currentUser?.isApprover || currentUser?.isAdmin) && (
          <>
            <Typography variant="overline" sx={{ color: '#94a3b8', px: 1.5, fontSize: '0.65rem', letterSpacing: '1px', mt: 3, display: 'block' }}>
              {currentUser?.isApprover && !currentUser?.isAdmin ? 'Approver' : 'Approvals'}
            </Typography>

            <List sx={{ mt: 1 }}>
              {approverItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <ListItem
                    key={item.text}
                    component={Link}
                    href={item.path}
                    onClick={() => isMobile && setMobileOpen(false)}
                    sx={{
                      borderRadius: 2,
                      mb: 0.5,
                      py: 1.2,
                      px: 1.5,
                      color: active ? '#fff' : '#94a3b8',
                      background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'transparent',
                      boxShadow: active ? '0 4px 15px rgba(79, 108, 255, 0.3)' : 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'rgba(255,255,255,0.08)',
                        color: '#fff',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                      <Icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: active ? 600 : 400 } } }}
                    />
                  </ListItem>
                );
              })}
            </List>
          </>
        )}

        {currentUser?.isAdmin && (
          <>
            <Typography variant="overline" sx={{ color: '#94a3b8', px: 1.5, fontSize: '0.65rem', letterSpacing: '1px', mt: 3, display: 'block' }}>
              Admin
            </Typography>

            <List sx={{ mt: 1 }}>
              {filterMenuItems(adminItems).map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <ListItem
                    key={item.text}
                    component={Link}
                    href={item.path}
                    onClick={() => isMobile && setMobileOpen(false)}
                    sx={{
                      borderRadius: 2,
                      mb: 0.5,
                      py: 1.2,
                      px: 1.5,
                      color: active ? '#fff' : '#94a3b8',
                      background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'transparent',
                      boxShadow: active ? '0 4px 15px rgba(79, 108, 255, 0.3)' : 'none',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: active ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'rgba(255,255,255,0.08)',
                        color: '#fff',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                      <Icon sx={{ fontSize: 20 }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.text}
                      slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: active ? 600 : 400 } } }}
                    />
                  </ListItem>
                );
              })}
            </List>
          </>
        )}

        {currentUser?.permissions?.canViewRequests && !currentUser?.isAdmin && (
          <>
            <Typography variant="overline" sx={{ color: '#94a3b8', px: 1.5, fontSize: '0.65rem', letterSpacing: '1px', mt: 3, display: 'block' }}>
              Requests
            </Typography>

            <List sx={{ mt: 1 }}>
              <ListItem
                component={Link}
                href="/admin/requests"
                onClick={() => isMobile && setMobileOpen(false)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  py: 1.2,
                  px: 1.5,
                  color: isActive('/admin/requests') ? '#fff' : '#94a3b8',
                  background: isActive('/admin/requests') ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'transparent',
                  boxShadow: isActive('/admin/requests') ? '0 4px 15px rgba(79, 108, 255, 0.3)' : 'none',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    background: isActive('/admin/requests') ? 'linear-gradient(135deg, #1a3a9e 0%, #4f6cff 100%)' : 'rgba(255,255,255,0.08)',
                    color: '#fff',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                  <AssignmentIcon sx={{ fontSize: 20 }} />
                </ListItemIcon>
                <ListItemText
                  primary="View Requests"
                  slotProps={{ primary: { sx: { fontSize: '0.875rem', fontWeight: isActive('/admin/requests') ? 600 : 400 } } }}
                />
              </ListItem>
            </List>
          </>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ p: 3, pt: 2, mt: 'auto' }}>
        {currentUser && (
          <>
            <Box
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{
                p: 2,
                borderRadius: 3,
                background: 'rgba(79, 108, 255, 0.1)',
                border: '1px solid rgba(79, 108, 255, 0.2)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                '&:hover': { background: 'rgba(79, 108, 255, 0.2)' },
                mb: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    background: 'linear-gradient(135deg, #4f6cff 0%, #001488 100%)',
                    fontSize: '0.9rem',
                    fontWeight: 'bold',
                  }}
                >
                  {currentUser.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: '#f8fafc', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {currentUser.username}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    {currentUser.isAdmin ? 'Admin' : 'User'}
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
              transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              PaperProps={{
                sx: {
                  borderRadius: 2,
                  minWidth: 200,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                }
              }}
            >
              <MenuItem
                onClick={() => {
                  router.push('/profile');
                  setAnchorEl(null);
                  isMobile && setMobileOpen(false);
                }}
              >
                <AccountCircleIcon sx={{ mr: 2, fontSize: 20 }} />
                View Profile
              </MenuItem>
              <MenuItem
                onClick={() => {
                  router.push('/profile/change-password');
                  setAnchorEl(null);
                  isMobile && setMobileOpen(false);
                }}
              >
                <LockIcon sx={{ mr: 2, fontSize: 20 }} />
                Change Password
              </MenuItem>
              <Divider />
              {currentUser.isAdmin && (
                <MenuItem
                  onClick={() => {
                    router.push('/auth/register');
                    setAnchorEl(null);
                    isMobile && setMobileOpen(false);
                  }}
                >
                  <PersonAddIcon sx={{ mr: 2, fontSize: 20 }} />
                  Register User
                </MenuItem>
              )}
              {currentUser.isAdmin && <Divider />}
              <MenuItem 
                onClick={handleLogout}
                sx={{ color: '#ef4444' }}
              >
                <LogoutIcon sx={{ mr: 2, fontSize: 20 }} />
                Logout
              </MenuItem>
            </Menu>

            {currentUser.isAdmin && (
              <Button
                fullWidth
                variant="outlined"
                startIcon={<PersonAddIcon />}
                onClick={() => router.push('/auth/register')}
                sx={{
                  color: '#cbd5e1',
                  borderColor: 'rgba(79, 108, 255, 0.3)',
                  textTransform: 'none',
                  mb: 1,
                  '&:hover': {
                    borderColor: '#4f6cff',
                    background: 'rgba(79, 108, 255, 0.1)',
                  },
                }}
              >
                Register User
              </Button>
            )}

            <Button
              fullWidth
              variant="text"
              startIcon={<LogoutIcon />}
              onClick={handleLogout}
              sx={{
                color: '#cbd5e1',
                textTransform: 'none',
                '&:hover': { background: 'rgba(255, 0, 0, 0.1)', color: '#ff6b6b' },
              }}
            >
              Logout
            </Button>
          </>
        )}
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile App Bar */}
      {isMobile && (
        <AppBar
          position="fixed"
          sx={{
            background: 'linear-gradient(135deg, #0052CC 0%, #003D99 100%)',
            zIndex: theme.zIndex.drawer + 1,
          }}
        >
          <Toolbar>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
              OSE Stock
            </Typography>
            {currentUser && (
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  background: 'linear-gradient(135deg, #4f6cff 0%, #001488 100%)',
                  fontSize: '0.875rem',
                }}
              >
                {currentUser.username.charAt(0).toUpperCase()}
              </Avatar>
            )}
          </Toolbar>
        </AppBar>
      )}

      {/* Mobile Drawer */}
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better mobile performance
          }}
          sx={{
            '& .MuiDrawer-paper': {
              width: 260,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Box
          sx={{
            width: 260,
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
          }}
        >
          {drawerContent}
        </Box>
      )}
    </>
  );
};

export default Sidebar;
