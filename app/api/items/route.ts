import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/lib/models/Item';
import Location from '@/lib/models/Location';
import { verifyAuth } from '@/lib/auth';

// GET all items
export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    
    // Get user auth info
    const auth = await verifyAuth(req);
    
    let query: any = {};
    
    // If user is not admin, filter by their location
    if (auth && !auth.isAdmin) {
      query.warehouseName = auth.location;
    }
    
    const items = await Item.find(query).sort({ createdAt: -1 });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch items' },
      { status: 500 }
    );
  }
}

// POST new item
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    // Verify authentication
    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    // For non-admin users, force warehouseName to their location
    if (!auth.isAdmin) {
      body.warehouseName = auth.location;
    } else {
      // For admin users only: Validate warehouse exists (case-insensitive)
      if (body.warehouseName && body.warehouseName.trim() !== '') {
        const warehouseInput = body.warehouseName.trim();
        const location = await Location.findOne({
          $or: [
            { name: { $regex: `^${warehouseInput}$`, $options: 'i' } },
            { code: { $regex: `^${warehouseInput}$`, $options: 'i' } }
          ]
        });

        if (!location) {
          return NextResponse.json(
            { error: `Warehouse/Location "${warehouseInput}" does not exist in the system. Please check the location name and try again.` },
            { status: 400 }
          );
        }

        // Use the correct location name from database (standardize casing)
        body.warehouseName = location.name;
      }
    }
    
    // Check if itemId already exists
    const existingItem = await Item.findOne({ itemId: body.itemId });
    if (existingItem) {
      return NextResponse.json(
        { error: 'Item ID already exists' },
        { status: 400 }
      );
    }

    const item = await Item.create(body);
    return NextResponse.json(item, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create item' },
      { status: 500 }
    );
  }
}
