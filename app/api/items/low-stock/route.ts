import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/lib/models/Item';
import { verifyAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Get user auth info
    const auth = await verifyAuth(req);
    
    let query: any = {
      $or: [
        { status: 'Low Stock' },
        { status: 'Out of Stock' }
      ]
    };
    
    // If user is not admin, filter by their location
    if (auth && !auth.isAdmin) {
      query.warehouseName = auth.location;
    }

    const items = await Item.find(query).sort({ quantity: 1 });

    // Categorize items
    const outOfStock = items.filter(item => item.status === 'Out of Stock');
    const lowStock = items.filter(item => item.status === 'Low Stock');

    const summary = {
      total: items.length,
      outOfStock: outOfStock.length,
      lowStock: lowStock.length,
    };

    return NextResponse.json({
      items,
      summary,
    });
  } catch (error) {
    console.error('Failed to fetch low stock items:', error);
    return NextResponse.json({ error: 'Failed to fetch low stock items' }, { status: 500 });
  }
}
