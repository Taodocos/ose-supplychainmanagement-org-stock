'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Alert,
  CircularProgress,
  Chip,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Category as CategoryIcon,
  Warning as WarningIcon,
  NavigateBefore as NavigateBeforeIcon,
  NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import Sidebar from '@/app/components/Sidebar';

interface Category {
  _id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
}

interface FormData {
  name: string;
  code: string;
  description: string;
}

export default function CategoriesPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    code: '',
    description: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) {
        router.push('/auth/login');
        return;
      }
      const data = await res.json();
      setCurrentUser(data.user);

      if (!data.user.isAdmin) {
        router.push('/');
        return;
      }

      fetchCategories();
    } catch (err) {
      router.push('/auth/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setIsEditing(true);
      setSelectedCategory(category);
      setFormData({
        name: category.name,
        code: category.code,
        description: category.description || '',
      });
    } else {
      setIsEditing(false);
      setSelectedCategory(null);
      setFormData({
        name: '',
        code: '',
        description: '',
      });
    }
    setError('');
    setSuccess('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setFormData({
      name: '',
      code: '',
      description: '',
    });
    setError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'code' ? value.toUpperCase() : value,
    }));
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    if (!formData.name || !formData.code) {
      setError('Name and code are required');
      return;
    }

    setSubmitting(true);

    try {
      const url = isEditing ? `/api/categories/${selectedCategory?._id}` : '/api/categories';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to save category');
        return;
      }

      setSuccess(isEditing ? 'Category updated successfully!' : 'Category created successfully!');
      fetchCategories();
      setTimeout(() => {
        handleCloseDialog();
        setSuccess('');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/categories/${selectedCategory._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to delete category');
        return;
      }

      setSuccess('Category deleted successfully!');
      fetchCategories();
      setDeleteDialogOpen(false);
      setSelectedCategory(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete category');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  // Pagination logic
  const totalPages = Math.ceil(categories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCategories = categories.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  return (
    <>
      <Sidebar />
      <Box sx={{ flexGrow: 1, ml: { xs: 0, md: '260px' }, mt: { xs: '64px', md: 0 }, minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 }, px: { xs: 2, sm: 3 } }}>
          {/* Header */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: { xs: 2, md: 4 }, gap: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b', fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}>
                Category Management
              </Typography>
              <Typography variant="body1" color="#64748b" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Manage item categories
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleOpenDialog()}
              sx={{ bgcolor: '#0052CC', '&:hover': { bgcolor: '#003d99' }, borderRadius: 2, px: 3, py: 1.5, minWidth: { xs: '100%', sm: 'auto' } }}
            >
              Add New Category
            </Button>
          </Box>

          {/* Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Total Categories
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {categories.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #DC143C 0%, #a00d2e 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Active
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {categories.filter((c) => c.isActive).length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    Inactive
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' }}>
                    {categories.filter((c) => !c.isActive).length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Categories Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <TableContainer sx={{ overflowX: 'auto' }}>
              <Table sx={{ minWidth: { xs: 300, sm: 650 } }}>
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: '0.75rem', sm: '0.875rem' }, display: { xs: 'none', sm: 'table-cell' } }}>Code</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: '0.75rem', sm: '0.875rem' }, display: { xs: 'none', md: 'table-cell' } }}>Description</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: { xs: '0.75rem', sm: '0.875rem' } }} align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4, color: '#64748b' }}>
                        No categories found. Click "Add New Category" to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedCategories.map((category) => (
                      <TableRow key={category._id} hover>
                        <TableCell>
                          <Box>
                            <Typography sx={{ fontWeight: 'bold', color: '#0052CC', fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                              {category.name}
                            </Typography>
                            <Typography variant="caption" sx={{ display: { xs: 'block', sm: 'none' }, color: '#64748b' }}>
                              {category.code}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                          <Chip label={category.code} size="small" variant="outlined" />
                        </TableCell>
                        <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{category.description || '-'}</TableCell>
                        <TableCell>
                          <Chip
                            label={category.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={category.isActive ? 'success' : 'default'}
                            sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenDialog(category)}
                            sx={{ color: '#3b82f6', p: { xs: 0.5, sm: 1 } }}
                          >
                            <EditIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedCategory(category);
                              setDeleteDialogOpen(true);
                            }}
                            sx={{ color: '#ef4444', p: { xs: 0.5, sm: 1 } }}
                          >
                            <DeleteIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            {categories.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 2,
                  borderTop: '1px solid #e5e7eb',
                }}
              >
                <Typography variant="body2" color="#64748b">
                  Showing {startIndex + 1} to {Math.min(endIndex, categories.length)} of {categories.length} categories
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<NavigateBeforeIcon />}
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      borderColor: '#e5e7eb',
                      color: '#64748b',
                      '&:hover': {
                        borderColor: '#0052CC',
                        bgcolor: '#f1f5f9',
                      },
                      '&.Mui-disabled': {
                        borderColor: '#e5e7eb',
                        color: '#cbd5e1',
                      },
                    }}
                  >
                    Previous
                  </Button>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      px: 2,
                      color: '#64748b',
                      fontWeight: 'medium',
                    }}
                  >
                    Page {currentPage} of {totalPages}
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    endIcon={<NavigateNextIcon />}
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      borderColor: '#e5e7eb',
                      color: '#64748b',
                      '&:hover': {
                        borderColor: '#0052CC',
                        bgcolor: '#f1f5f9',
                      },
                      '&.Mui-disabled': {
                        borderColor: '#e5e7eb',
                        color: '#cbd5e1',
                      },
                    }}
                  >
                    Next
                  </Button>
                </Box>
              </Box>
            )}
          </Paper>

          {/* Add/Edit Dialog */}
          <Dialog
            open={dialogOpen}
            onClose={handleCloseDialog}
            maxWidth="sm"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 20, 136, 0.25)',
              },
            }}
          >
            <DialogTitle
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)',
                color: 'white',
                borderRadius: '24px 24px 0 0',
              }}
            >
              {isEditing ? 'Edit Category' : 'Add New Category'}
              <IconButton onClick={handleCloseDialog} sx={{ color: 'white' }}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {success}
                </Alert>
              )}

              <TextField
                fullWidth
                label="Category Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={submitting}
                margin="normal"
                required
                placeholder="e.g., Medical Equipment, Supplies"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Category Code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                disabled={submitting}
                margin="normal"
                required
                placeholder="e.g., MED, SUPP"
                helperText="Will be converted to uppercase automatically"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />

              <TextField
                fullWidth
                label="Description (Optional)"
                name="description"
                value={formData.description}
                onChange={handleChange}
                disabled={submitting}
                margin="normal"
                multiline
                rows={3}
                placeholder="e.g., Medical equipment and devices"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </DialogContent>
            <DialogActions sx={{ p: 3, borderTop: '1px solid #e5e7eb' }}>
              <Button onClick={handleCloseDialog} disabled={submitting}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={submitting}
                sx={{ bgcolor: '#0052CC', '&:hover': { bgcolor: '#003d99' }, borderRadius: 2 }}
              >
                {submitting ? 'Saving...' : isEditing ? 'Update Category' : 'Create Category'}
              </Button>
            </DialogActions>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <Dialog
            open={deleteDialogOpen}
            onClose={() => setDeleteDialogOpen(false)}
            PaperProps={{
              sx: {
                borderRadius: '24px',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(239, 68, 68, 0.2)',
              },
            }}
          >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, borderRadius: '24px 24px 0 0' }}>
              <WarningIcon color="error" /> Confirm Delete
            </DialogTitle>
            <DialogContent>
              <Typography>
                Are you sure you want to delete <strong>{selectedCategory?.name}</strong>? This action cannot be undone.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDeleteDialogOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button
                onClick={handleDelete}
                color="error"
                variant="contained"
                disabled={submitting}
              >
                Delete
              </Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </>
  );
}
