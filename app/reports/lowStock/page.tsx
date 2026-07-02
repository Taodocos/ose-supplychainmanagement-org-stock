'use client';

import {
  Box,
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  TablePagination,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  Inventory as InventoryIcon,
  FileDownload as ExportIcon,
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

interface LowStockItem {
  _id: string;
  itemId: string;
  itemName: string;
  category: string;
  quantity: number;
  unitMeasurement: string;
  unitPrice: number;
  totalPrice: number;
  warehouseName?: string;
  status: string;
}

interface LowStockSummary {
  total: number;
  outOfStock: number;
  lowStock: number;
}

export default function LowStockAlertsPage() {
  const [lowStockItems, setLowStockItems] = useState<LowStockItem[]>([]);
  const [lowStockSummary, setLowStockSummary] = useState<LowStockSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LowStockItem | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    fetchLowStockItems();
  }, []);

  const fetchLowStockItems = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/items/low-stock', {
        credentials: 'include',
      });
      const data = await response.json();
      setLowStockItems(data.items || []);
      setLowStockSummary(data.summary || null);
    } catch (err) {
      console.error('Failed to fetch low stock items:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = lowStockItems.filter(item =>
    item.itemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.warehouseName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedItems = filteredItems.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleExportCSV = () => {
    // Create CSV content
    const headers = ['Item Code', 'Item Name', 'Category', 'Warehouse', 'Quantity', 'Unit Measurement', 'Unit Price', 'Total Price', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredItems.map(item => [
        item.itemId,
        `"${item.itemName}"`,
        `"${item.category}"`,
        `"${item.warehouseName || '-'}"`,
        item.quantity,
        item.unitMeasurement,
        item.unitPrice,
        item.totalPrice,
        `"${item.status}"`
      ].join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `low-stock-alerts-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Sidebar />
      <Header />
      <Box sx={{ flexGrow: 1, ml: { xs: 0, md: '260px' }, mt: '64px', minHeight: '100vh', bgcolor: '#f1f5f9' }}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b', mb: 1 }}>
                Low Stock Alerts
              </Typography>
              <Typography variant="body1" color="#64748b">
                Monitor items with low or out of stock quantities
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<ExportIcon />}
              onClick={handleExportCSV}
              disabled={filteredItems.length === 0}
              sx={{
                background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #003d99 0%, #0052CC 100%)',
                },
                borderRadius: 2,
                px: 3,
                py: 1.5,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              Export CSV
            </Button>
          </Box>

          {/* Summary Cards */}
          {lowStockSummary && lowStockSummary.total > 0 && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ opacity: 0.9 }}>Out of Stock</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.75rem', sm: '2rem' } }}>
                      {lowStockSummary.outOfStock}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ opacity: 0.9 }}>Low Stock</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.75rem', sm: '2rem' } }}>
                      {lowStockSummary.lowStock}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 4 }}>
                <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                  <CardContent>
                    <Typography variant="h6" sx={{ opacity: 0.9 }}>Total Alerts</Typography>
                    <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.75rem', sm: '2rem' } }}>
                      {lowStockSummary.total}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Search Bar */}
          <Box sx={{ mb: 4 }}>
            <TextField
              fullWidth
              placeholder="Search by Item Code, Name, Category, or Warehouse..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{
                bgcolor: '#f0f4ff',
                borderRadius: 2,
                '& .MuiOutlinedInput-root': {
                  borderColor: '#e2e8f0',
                }
              }}
            />
          </Box>

          {/* Items Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Code</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Warehouse</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Unit Price</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        Loading...
                      </TableCell>
                    </TableRow>
                  ) : filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <InventoryIcon sx={{ fontSize: 40, color: '#cbd5e1' }} />
                          <Typography color="#64748b">No low stock items found</Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedItems.map((item) => (
                      <TableRow 
                        key={item._id} 
                        hover 
                        sx={{ bgcolor: item.status === 'Out of Stock' ? '#fef2f2' : 'inherit' }}
                      >
                        <TableCell>
                          <Typography sx={{ fontWeight: 'bold', color: '#0052CC' }}>{item.itemId}</Typography>
                        </TableCell>
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell><Chip label={item.category} size="small" /></TableCell>
                        <TableCell>{item.warehouseName || '-'}</TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontWeight: 'bold', color: item.status === 'Out of Stock' ? '#ef4444' : '#f97316' }}>
                            {item.quantity} {item.unitMeasurement}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">{item.unitPrice.toLocaleString()}</TableCell>
                        <TableCell>
                          <Chip 
                            label={item.status} 
                            size="small" 
                            sx={{ 
                              bgcolor: item.status === 'Out of Stock' ? '#ef4444' : '#f97316',
                              color: 'white',
                              fontWeight: 'bold'
                            }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton 
                            size="small" 
                            onClick={() => {
                              setSelectedItem(item);
                              setViewDialogOpen(true);
                            }}
                          >
                            <ViewIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination 
              component="div" 
              count={filteredItems.length} 
              page={page} 
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage} 
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>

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
                boxShadow: '0 25px 50px -12px rgba(0, 20, 136, 0.15)',
              }
            }}
          >
            <DialogTitle sx={{ bgcolor: '#f1f5f9', borderRadius: '24px 24px 0 0' }}>Item Details</DialogTitle>
            <DialogContent dividers>
              {selectedItem && (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Item ID</Typography><Typography fontWeight="bold">{selectedItem.itemId}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Item Name</Typography><Typography fontWeight="bold">{selectedItem.itemName}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Category</Typography><Typography>{selectedItem.category}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Warehouse</Typography><Typography>{selectedItem.warehouseName || '-'}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Quantity</Typography><Typography fontWeight="bold" sx={{ color: selectedItem.status === 'Out of Stock' ? '#ef4444' : '#f97316' }}>{selectedItem.quantity} {selectedItem.unitMeasurement}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Unit Price</Typography><Typography>{selectedItem.unitPrice.toLocaleString()}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Total Value</Typography><Typography fontWeight="bold">{selectedItem.totalPrice.toLocaleString()}</Typography></Grid>
                  <Grid size={{ xs: 6 }}><Typography color="textSecondary">Status</Typography>
                    <Chip 
                      label={selectedItem.status} 
                      sx={{ 
                        bgcolor: selectedItem.status === 'Out of Stock' ? '#ef4444' : '#f97316',
                        color: 'white',
                        fontWeight: 'bold',
                        mt: 1
                      }}
                    />
                  </Grid>
                </Grid>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
            </DialogActions>
          </Dialog>
        </Container>
      </Box>
    </>
  );
}
