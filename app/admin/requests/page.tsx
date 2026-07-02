'use client';

import Sidebar from '@/app/components/Sidebar';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Chip,
  Grid,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as ApproveIcon,
  Cancel as RejectIcon,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';

interface ItemRequest {
  _id: string;
  itemId: string;
  itemName: string;
  category: string;
  requestedQuantity: number;
  requestedBy: string;
  requestedByUserId: string;
  department: string;
  numberOfPatients?: number;
  typeOfPatient?: string;
  useFor: string;
  location: string;
  status: string;
  denyReason?: string;
  createdAt: string;
}

export default function ViewRequestsPage() {
  const [requests, setRequests] = useState<ItemRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<ItemRequest | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [denyDialogOpen, setDenyDialogOpen] = useState(false);
  const [denyReason, setDenyReason] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuRequest, setMenuRequest] = useState<ItemRequest | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCurrentUser();
    fetchRequests();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        
        // Check permission
        if (!data.user.isAdmin && !data.user.permissions?.canViewRequests) {
          // Redirect if no permission
          window.location.href = '/dashboard';
        }
      }
    } catch (err) {
      console.error('Failed to fetch current user:', err);
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/requests');
      const data = await response.json();
      setRequests(data);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.itemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.itemId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.requestedBy?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || req.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const totalRequests = filteredRequests.length;
  const pendingRequests = filteredRequests.filter(r => r.status === 'Unseen' || r.status === 'Seen').length;
  const acceptedRequests = filteredRequests.filter(r => r.status === 'Approved').length;
  const deniedRequests = filteredRequests.filter(r => r.status === 'Rejected').length;

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, request: ItemRequest) => {
    setAnchorEl(event.currentTarget);
    setMenuRequest(request);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setMenuRequest(null);
  };

  const handleStatusChange = async (requestId: string, newStatus: string, reason?: string) => {
    try {
      setProcessingId(requestId);
      const body: any = { status: newStatus };
      if (reason) {
        body.denyReason = reason;
      }
      const response = await fetch(`/api/requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error('Failed to update status');
      fetchRequests();
      handleMenuClose();
      setViewDialogOpen(false);
      setDenyDialogOpen(false);
      setDenyReason('');
    } catch (err) {
      console.error('Status update failed:', err);
      alert('Failed to update request status');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <>
      <Sidebar />
      <Box sx={{ flexGrow: 1, ml: { xs: 0, md: '260px' }, minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b' }}>View Requests</Typography>
            <Typography variant="body1" color="#64748b">Review and manage item requests from your location</Typography>
          </Box>

          {/* Search and Filter */}
          <Grid container spacing={2} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                placeholder="Search by Item, Department, or Requester..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(0);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ color: '#64748b' }}>🔍</Box>
                      </InputAdornment>
                    ),
                  }
                }}
                sx={{
                  bgcolor: '#f0f4ff',
                  borderRadius: 2,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                select
                label="Filter by Status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
                sx={{ bgcolor: '#f0f4ff', borderRadius: 2 }}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Unseen">Pending</MenuItem>
                <MenuItem value="Seen">Pending</MenuItem>
                <MenuItem value="Approved">Accepted</MenuItem>
                <MenuItem value="Rejected">Denied</MenuItem>
              </TextField>
            </Grid>
          </Grid>

          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Total Requests</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{totalRequests}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Pending</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{pendingRequests}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Accepted</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{acceptedRequests}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #DC143C 0%, #a00d2e 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Denied</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{deniedRequests}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Requests Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Code</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Department</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Requested By</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Type of Patient</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={8} align="center">Loading...</TableCell></TableRow>
                  ) : filteredRequests.length === 0 ? (
                    <TableRow><TableCell colSpan={8} align="center">No requests found</TableCell></TableRow>
                  ) : (
                    filteredRequests.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((req) => (
                      <TableRow key={req._id} hover>
                        <TableCell><Typography sx={{ fontWeight: 'bold', color: '#3b82f6' }}>{req.itemId}</Typography></TableCell>
                        <TableCell>{req.itemName}</TableCell>
                        <TableCell>{req.department}</TableCell>
                        <TableCell>{req.requestedBy}</TableCell>
                        <TableCell align="right"><Typography sx={{ fontWeight: 'bold' }}>{req.requestedQuantity}</Typography></TableCell>
                        <TableCell>{req.typeOfPatient || '-'}</TableCell>
                        <TableCell>
                          <Chip 
                            label={
                              req.status === 'Unseen' || req.status === 'Seen' ? 'Pending' :
                              req.status === 'Approved' ? 'Accepted' :
                              req.status === 'Rejected' ? 'Denied' :
                              req.status
                            }
                            size="small"
                            color={
                              req.status === 'Unseen' || req.status === 'Seen' ? 'warning' :
                              req.status === 'Approved' ? 'success' :
                              req.status === 'Rejected' ? 'error' :
                              'default'
                            }
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton size="small" onClick={(e) => handleMenuOpen(e, req)}><MoreVertIcon /></IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination component="div" count={filteredRequests.length} page={page} onPageChange={(e, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
          </Paper>

          {/* Actions Menu */}
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
            <MenuItem onClick={() => { setSelectedRequest(menuRequest); setViewDialogOpen(true); handleMenuClose(); }}>
              <ViewIcon sx={{ mr: 1 }} /> View Details
            </MenuItem>
          </Menu>

          {/* View Details Dialog */}
          <Dialog 
            open={viewDialogOpen} 
            onClose={() => setViewDialogOpen(false)} 
            maxWidth="sm" 
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: '24px',
                overflow: 'hidden',
              }
            }}
          >
            <DialogTitle sx={{ bgcolor: '#f1f5f9', fontWeight: 'bold', background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>Request Details</DialogTitle>
            <DialogContent dividers sx={{ pt: 3 }}>
              {selectedRequest && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Item Code</Typography><Typography fontWeight="bold">{selectedRequest.itemId}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Item Name</Typography><Typography fontWeight="bold">{selectedRequest.itemName}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Category</Typography><Typography>{selectedRequest.category}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Quantity</Typography><Typography>{selectedRequest.requestedQuantity}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Department</Typography><Typography>{selectedRequest.department}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Requested By</Typography><Typography>{selectedRequest.requestedBy}</Typography></Grid>
                  {selectedRequest.numberOfPatients && (
                    <Grid size={{ xs: 6 }}><Typography color="textSecondary">Number of Patients</Typography><Typography>{selectedRequest.numberOfPatients}</Typography></Grid>
                  )}
                  {selectedRequest.typeOfPatient && (
                    <Grid size={{ xs: 6 }}><Typography color="textSecondary">Type of Patient</Typography><Typography>{selectedRequest.typeOfPatient}</Typography></Grid>
                  )}
                  <Grid size={{ xs: 12 }}><Typography color="textSecondary">Use For</Typography><Typography>{selectedRequest.useFor}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Status</Typography><Chip label={selectedRequest.status === 'Unseen' || selectedRequest.status === 'Seen' ? 'Pending' : selectedRequest.status === 'Approved' ? 'Accepted' : selectedRequest.status === 'Rejected' ? 'Denied' : selectedRequest.status} size="small" color={selectedRequest.status === 'Unseen' || selectedRequest.status === 'Seen' ? 'warning' : selectedRequest.status === 'Approved' ? 'success' : 'error'} /></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Date</Typography><Typography>{new Date(selectedRequest.createdAt).toLocaleDateString()}</Typography></Grid>
                  {selectedRequest.status === 'Rejected' && selectedRequest.denyReason && (
                    <Grid size={{ xs: 12 }}><Typography color="textSecondary">Denial Reason</Typography><Typography sx={{ color: '#DC143C', fontStyle: 'italic' }}>{selectedRequest.denyReason}</Typography></Grid>
                  )}
                </Grid>
              )}
            </DialogContent>
            <DialogActions>
              {selectedRequest && (selectedRequest.status === 'Unseen' || selectedRequest.status === 'Seen') && (
                <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                  <Button 
                    variant="contained" 
                    color="success" 
                    startIcon={<ApproveIcon />}
                    onClick={() => handleStatusChange(selectedRequest._id, 'Approved')}
                    disabled={processingId === selectedRequest._id}
                    sx={{ flex: 1, textTransform: 'none', bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
                  >
                    Accept
                  </Button>
                  <Button 
                    variant="contained" 
                    color="error" 
                    startIcon={<RejectIcon />}
                    onClick={() => setDenyDialogOpen(true)}
                    disabled={processingId === selectedRequest._id}
                    sx={{ flex: 1, textTransform: 'none', bgcolor: '#DC143C', '&:hover': { bgcolor: '#a00d2e' } }}
                  >
                    Deny
                  </Button>
                  <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
                </Box>
              )}
              {selectedRequest && (selectedRequest.status === 'Approved' || selectedRequest.status === 'Rejected') && (
                <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
              )}
            </DialogActions>
          </Dialog>

          {/* Deny Reason Dialog */}
          <Dialog
            open={denyDialogOpen}
            onClose={() => {
              setDenyDialogOpen(false);
              setDenyReason('');
            }}
            maxWidth="sm"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: '24px',
                overflow: 'hidden',
              }
            }}
          >
            <DialogTitle sx={{ bgcolor: '#f1f5f9', fontWeight: 'bold' }}>
              Deny Request
            </DialogTitle>
            <DialogContent dividers sx={{ pt: 3 }}>
              <Typography sx={{ mb: 2 }}>
                Please provide a reason for denying this request:
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Enter denial reason..."
                value={denyReason}
                onChange={(e) => setDenyReason(e.target.value)}
                variant="outlined"
              />
            </DialogContent>
            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button 
                onClick={() => {
                  setDenyDialogOpen(false);
                  setDenyReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={() => selectedRequest && handleStatusChange(selectedRequest._id, 'Rejected', denyReason)}
                disabled={processingId === selectedRequest?._id || !denyReason.trim()}
              >
                Confirm Denial
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </>
  );
}
