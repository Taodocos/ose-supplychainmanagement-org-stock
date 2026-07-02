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
  MenuItem,
} from '@mui/material';
import {
  Search as SearchIcon,
  Download as DownloadIcon,
  Inventory as StockIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface RegisteredItem {
  _id: string;
  itemId: string;
  itemName: string;
  category: string;
  quantity: number;
  initialQuantity: number;
  unitPrice: number;
  totalPrice: number;
  warehouseName?: string;
  recordedBy?: string;
  supplierName?: string;
  purchaseDate?: string;
  expiryDate?: string;
  recordDate?: string;
  manufacturerInfo?: string;
  status: string;
  updatedAt: string;
}

export default function RegisteredItemsReport() {
  const router = useRouter();
  const [items, setItems] = useState<RegisteredItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<RegisteredItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('itemId');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    let filtered = items.filter(
      (item) =>
        item.itemName.toLowerCase().includes(search.toLowerCase()) ||
        item.itemId.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        (item.warehouseName && item.warehouseName.toLowerCase().includes(search.toLowerCase())) ||
        (item.recordedBy && item.recordedBy.toLowerCase().includes(search.toLowerCase()))
    );

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((item) => item.status === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal: any = a[sortBy as keyof RegisteredItem];
      let bVal: any = b[sortBy as keyof RegisteredItem];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredItems(filtered);
    setPage(0);
  }, [search, items, sortBy, sortOrder, filterStatus]);

  const fetchItems = async () => {
    try {
      const response = await fetch('/api/items', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        console.error('API error:', response.status, response.statusText);
        const errorData = await response.json().catch(() => ({}));
        console.error('Error data:', errorData);
        setItems([]);
        setFilteredItems([]);
        return;
      }
      
      const data = await response.json();
      console.log('Fetched items:', data);
      // Ensure data is an array
      const itemsArray = Array.isArray(data) ? data : [];
      setItems(itemsArray);
      setFilteredItems(itemsArray);
    } catch (err) {
      console.error('Failed to fetch items:', err);
      setItems([]);
      setFilteredItems([]);
    } finally {
      setLoading(false);
    }
  };

  const totalValue = items.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const lowStockItems = items.filter((item) => item.status === 'Low Stock').length;

  const handleExportCSV = () => {
    const headers = ['Item Code', 'Item Name', 'Category', 'Quantity', 'Unit Price', 'Total Value', 'Location', 'Recorded By', 'Supplier', 'Record Date', 'Status'];
    const rows = filteredItems.map((item) => [
      item.itemId, item.itemName, item.category, item.quantity, item.unitPrice, item.totalPrice, 
      item.warehouseName || '-', item.recordedBy || '-', item.supplierName || '-',
      item.recordDate ? new Date(item.recordDate).toLocaleDateString() : '-', item.status
    ]);
    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'registered_items_report.csv';
    a.click();
  };

  return (
    <>
      <Sidebar />
      <Box sx={{ flexGrow: 1, ml: { xs: 0, md: '260px' }, minHeight: '100vh', bgcolor: '#f8fafc' }}>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1e293b' }}>Registered Stock Report</Typography>
              <Typography variant="body1" color="#64748b">Complete stock listing</Typography>
            </Box>
            <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExportCSV}
              sx={{ bgcolor: '#0052CC', '&:hover': { bgcolor: '#003d99' }, borderRadius: 2 }}>
              Export CSV
            </Button>
          </Box>

          {/* Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Total Items</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' } }}>{items.length}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #DC143C 0%, #a00d2e 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Total Quantity</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' } }}>{totalQuantity}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Total Value</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' } }}>{(totalValue || 0).toLocaleString()}</Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3, background: 'linear-gradient(135deg, #0052CC 0%, #003d99 100%)', color: 'white' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>Low Stock</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 'bold', fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' } }}>{lowStockItems}</Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Search and Filters */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth placeholder="Search by name, code, category, location, or recorded by..." value={search} onChange={(e) => setSearch(e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField select fullWidth label="Sort By" value={sortBy} onChange={(e) => setSortBy(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                  <MenuItem value="itemId">Item Code</MenuItem>
                  <MenuItem value="itemName">Item Name</MenuItem>
                  <MenuItem value="category">Category</MenuItem>
                  <MenuItem value="quantity">Quantity</MenuItem>
                  <MenuItem value="totalPrice">Total Value</MenuItem>
                  <MenuItem value="warehouseName">Location</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField select fullWidth label="Order" value={sortOrder} onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                  <MenuItem value="asc">Ascending</MenuItem>
                  <MenuItem value="desc">Descending</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                <TextField select fullWidth label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="In Stock">In Stock</MenuItem>
                  <MenuItem value="Low Stock">Low Stock</MenuItem>
                  <MenuItem value="Out of Stock">Out of Stock</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </Paper>

          {/* Table */}
          <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Code</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Item Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Unit Price</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">Total Value</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Recorded By</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Supplier</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Record Date</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={11} align="center">Loading...</TableCell></TableRow>
                  ) : filteredItems.length === 0 ? (
                    <TableRow><TableCell colSpan={11} align="center">No items found</TableCell></TableRow>
                  ) : (
                    filteredItems.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => (
                      <TableRow key={item._id} hover>
                        <TableCell><Typography sx={{ fontWeight: 'bold', color: '#3b82f6' }}>{item.itemId}</Typography></TableCell>
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell><Chip label={item.category} size="small" /></TableCell>
                        <TableCell align="right"><Typography sx={{ fontWeight: 'bold' }}>{item.quantity}</Typography></TableCell>
                        <TableCell align="right">{(item.unitPrice || 0).toLocaleString()}</TableCell>
                        <TableCell align="right"><Typography sx={{ fontWeight: 'bold', color: '#10b981' }}>{(item.totalPrice || 0).toLocaleString()}</Typography></TableCell>
                        <TableCell>{item.warehouseName || '-'}</TableCell>
                        <TableCell>{item.recordedBy || '-'}</TableCell>
                        <TableCell>{item.supplierName || '-'}</TableCell>
                        <TableCell>{item.recordDate ? new Date(item.recordDate).toLocaleDateString() : '-'}</TableCell>
                        <TableCell>
                          <Chip label={item.status} size="small" color={item.status === 'In Stock' ? 'success' : item.status === 'Low Stock' ? 'warning' : 'error'} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination component="div" count={filteredItems.length} page={page} onPageChange={(e, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} />
          </Paper>
        </Container>
      </Box>
    </>
  );
}
