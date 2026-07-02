'use client';

import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import {
  Box,
  Container,
  Typography,
  Paper,
  Grid,
  Avatar,
  Chip,
  Card,
  CardContent,
  Divider,
  Button,
} from '@mui/material';
import {
  Email as EmailIcon,
  LocationOn as LocationIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      if (!res.ok) {
        router.push('/auth/login');
        return;
      }
      const data = await res.json();
      setCurrentUser(data.user);
    } catch (err) {
      console.error('Failed to fetch user:', err);
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const permissions = currentUser?.permissions || {};
  const permissionsList = [
    { key: 'canRegisterItems', label: 'Register Items' },
    { key: 'canIssueItems', label: 'Issue Items' },
    { key: 'canRequestItems', label: 'Request Items' },
    { key: 'canViewRequests', label: 'View Requests' },
    { key: 'canManageLocations', label: 'Manage Locations' },
    { key: 'canManageCategories', label: 'Manage Categories' },
    { key: 'canApproveItems', label: 'Approve Items' },
    { key: 'canViewReports', label: 'View Reports' },
  ];

  return (
    <>
      <Sidebar />
      <Header />
      <Box sx={{ flexGrow: 1, ml: { xs: 0, md: '260px' }, mt: '64px', minHeight: '100vh', bgcolor: '#f1f5f9' }}>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b', mb: 4 }}>
            My Profile
          </Typography>

          {loading ? (
            <Typography>Loading...</Typography>
          ) : currentUser ? (
            <Grid container spacing={3}>
              {/* Profile Card */}
              <Grid size={{ xs: 12, md: 4 }}>
                <Card sx={{ borderRadius: 3, textAlign: 'center' }}>
                  <CardContent sx={{ p: 4 }}>
                    <Avatar
                      sx={{
                        width: 120,
                        height: 120,
                        margin: '0 auto',
                        background: 'linear-gradient(135deg, #0052CC 0%, #003D99 100%)',
                        fontSize: '3rem',
                        fontWeight: 'bold',
                        mb: 2,
                      }}
                    >
                      {currentUser.username.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {currentUser.username}
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                      {currentUser.email}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
                      {currentUser.isAdmin && (
                        <Chip
                          icon={<AdminIcon />}
                          label="Admin"
                          color="error"
                          size="small"
                        />
                      )}
                      {currentUser.isApprover && (
                        <Chip
                          label="Approver"
                          color="success"
                          size="small"
                        />
                      )}
                    </Box>
                    <Divider sx={{ my: 3 }} />
                    <Button
                      fullWidth
                      variant="contained"
                      startIcon={<LockIcon />}
                      onClick={() => router.push('/profile/change-password')}
                      sx={{
                        bgcolor: '#0052CC',
                        '&:hover': { bgcolor: '#003D99' },
                        borderRadius: 2,
                        textTransform: 'none',
                      }}
                    >
                      Change Password
                    </Button>
                  </CardContent>
                </Card>
              </Grid>

              {/* Details Card */}
              <Grid size={{ xs: 12, md: 8 }}>
                <Card sx={{ borderRadius: 3, mb: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                      Account Information
                    </Typography>
                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: '#dbeafe' }}>
                            <EmailIcon sx={{ color: '#0052CC' }} />
                          </Avatar>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Email Address
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {currentUser.email}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: '#dcfce7' }}>
                            <LocationIcon sx={{ color: '#059669' }} />
                          </Avatar>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Location
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {currentUser.location}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: '#fef3c7' }}>
                            <AdminIcon sx={{ color: '#d97706' }} />
                          </Avatar>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Role
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500 }}>
                              {currentUser.isAdmin ? 'Administrator' : currentUser.isApprover ? 'Approver' : 'User'}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: '#e0e7ff' }}>
                            <CheckIcon sx={{ color: '#4f46e5' }} />
                          </Avatar>
                          <Box>
                            <Typography variant="caption" color="textSecondary">
                              Account Status
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 500, color: '#10b981' }}>
                              Active
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* Permissions Card */}
                <Card sx={{ borderRadius: 3 }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                      Permissions
                    </Typography>
                    {currentUser.isAdmin ? (
                      <Box sx={{ textAlign: 'center', py: 3 }}>
                        <AdminIcon sx={{ fontSize: 48, color: '#DC143C', mb: 2 }} />
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          You have full administrator access
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          All permissions are granted
                        </Typography>
                      </Box>
                    ) : (
                      <Grid container spacing={2}>
                        {permissionsList.map((perm) => (
                          <Grid size={{ xs: 12, sm: 6 }} key={perm.key}>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                p: 1.5,
                                borderRadius: 2,
                                bgcolor: permissions[perm.key] ? '#dcfce7' : '#fee2e2',
                              }}
                            >
                              {permissions[perm.key] ? (
                                <CheckIcon sx={{ color: '#059669', fontSize: 20 }} />
                              ) : (
                                <CancelIcon sx={{ color: '#dc2626', fontSize: 20 }} />
                              )}
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 500,
                                  color: permissions[perm.key] ? '#059669' : '#dc2626',
                                }}
                              >
                                {perm.label}
                              </Typography>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          ) : (
            <Typography>No user data available</Typography>
          )}
        </Container>
      </Box>
    </>
  );
}
