import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/lib/models/Item';
import IssuedItem from '@/lib/models/IssuedItem';
import { verifyAuth } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    
    // Get user auth info
    const auth = await verifyAuth(req);
    
    let itemQuery: any = {};
    let issuedQuery: any = {};
    
    // If user is not admin, filter by their location
    if (auth && !auth.isAdmin) {
      itemQuery.warehouseName = auth.location;
      issuedQuery.warehouseLocation = auth.location;
    }
    
    const [
      totalItems,
      totalQuantity,
      lowStockItems,
      outOfStockItems,
      totalIssuedRecords,
      activeIssues,
      items,
      issuedItemsValue
    ] = await Promise.all([
      Item.countDocuments(itemQuery),
      Item.aggregate([{ $match: itemQuery }, { $group: { _id: null, total: { $sum: '$initialQuantity' } } }]),
      Item.countDocuments({ ...itemQuery, status: 'Low Stock' }),
      Item.countDocuments({ ...itemQuery, status: 'Out of Stock' }),
      IssuedItem.countDocuments(issuedQuery),
      IssuedItem.countDocuments({ ...issuedQuery, approvalStatus: 'Pending' }),
      Item.aggregate([{ $match: itemQuery }, { $group: { _id: null, totalValue: { $sum: '$totalPrice' } } }]),
      IssuedItem.aggregate([
        { $match: issuedQuery },
        { 
          $lookup: {
            from: 'items',
            localField: 'itemId',
            foreignField: '_id',
            as: 'itemDetails'
          }
        },
        { $unwind: '$itemDetails' },
        {
          $group: {
            _id: null,
            totalIssuedValue: {
              $sum: { $multiply: ['$issuedQuantity', '$itemDetails.unitPrice'] }
            }
          }
        }
      ])
    ]);

    return NextResponse.json({
      totalItems,
      totalQuantity: totalQuantity[0]?.total || 0,
      totalValue: items[0]?.totalValue || 0,
      lowStockItems,
      outOfStockItems,
      totalIssuedRecords,
      activeIssues,
      totalIssuedValue: issuedItemsValue[0]?.totalIssuedValue || 0
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
