import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Request from '@/lib/models/Request';
import IssuedItem from '@/lib/models/IssuedItem';
import Item from '@/lib/models/Item';
import { verifyAuth } from '@/lib/auth';
import { reduceInventory } from '@/lib/inventoryManager';

// GET all requests (filtered by location for non-admins)
export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const auth = await verifyAuth(req);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let query: any = {};

    // If user is not admin, show requests from their location (requests made by users in their location)
    if (!auth.isAdmin) {
      query.location = auth.location;
    }

    const requests = await Request.find(query).sort({ createdAt: -1 });
    return NextResponse.json(requests);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch requests' },
      { status: 500 }
    );
  }
}

// POST create new request
export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const auth = await verifyAuth(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // If user is admin, automatically set status to Approved
    const status = auth.isAdmin ? 'Approved' : 'Unseen';

    const newRequest = await Request.create({
      ...body,
      requestedBy: auth.username,
      requestedByUserId: auth.userId,
      location: auth.location,
      status: status
    });

    // If admin request is approved, auto-issue it
    if (auth.isAdmin && status === 'Approved') {
      try {
        // Get the item to get itemCode and unitPrice
        const item = await Item.findOne({ itemId: newRequest.itemId });
        if (!item) {
          return NextResponse.json(
            { error: 'Item not found' },
            { status: 404 }
          );
        }

        // Create IssuedItem with the admin who creates the request as issuedBy
        const issuedItem = new IssuedItem({
          itemId: item._id,
          itemCode: newRequest.itemId,
          itemName: newRequest.itemName,
          issuedQuantity: newRequest.requestedQuantity,
          unitPrice: newRequest.unitPrice || item.unitPrice,
          issuedTo: newRequest.requestedBy,
          issueDate: newRequest.issueDate || new Date(),
          purpose: newRequest.useFor,
          issuedBy: auth.username, // The admin who creates the request
          issuedByUserId: auth.userId,
          approvalStatus: 'Pending', // Waiting for approver
          warehouseLocation: newRequest.location,
          dateRecorded: newRequest.dateRecorded || new Date(),
          status: 'Active',
        });

        await issuedItem.save();

        // Reduce item quantity using safe inventory manager
        const inventoryResult = await reduceInventory(item._id, newRequest.requestedQuantity);
        
        if (!inventoryResult.success) {
          // Revert the IssuedItem creation if inventory reduction failed
          await IssuedItem.deleteOne({ _id: issuedItem._id });
          return NextResponse.json(
            { error: `Failed to reduce inventory: ${inventoryResult.message}` },
            { status: 400 }
          );
        }
      } catch (error: any) {
        console.error('Failed to auto-issue admin request:', error);
        // Don't fail the request creation, just log the error
      }
    }

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create request' },
      { status: 500 }
    );
  }
}
