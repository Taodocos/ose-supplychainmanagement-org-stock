import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Request from '@/lib/models/Request';
import IssuedItem from '@/lib/models/IssuedItem';
import Item from '@/lib/models/Item';
import { verifyAuth } from '@/lib/auth';
import { reduceInventory } from '@/lib/inventoryManager';
import mongoose from 'mongoose';

// PUT update request status
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const auth = await verifyAuth(req);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid request ID' },
        { status: 400 }
      );
    }

    const { status, denyReason } = await req.json();

    if (!status || !['Unseen', 'Seen', 'Approved', 'Rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Validate denyReason is provided when rejecting
    if (status === 'Rejected' && !denyReason?.trim()) {
      return NextResponse.json(
        { error: 'Denial reason is required when rejecting a request' },
        { status: 400 }
      );
    }

    const request = await Request.findById(id);
    if (!request) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      );
    }

    // Check location access
    if (!auth.isAdmin && request.location !== auth.location) {
      return NextResponse.json(
        { error: 'Unauthorized. You can only view requests in your location.' },
        { status: 403 }
      );
    }

    // If approving, create an IssuedItem
    if (status === 'Approved') {
      try {
        // Get the item to get itemCode and unitPrice
        const item = await Item.findOne({ itemId: request.itemId });
        if (!item) {
          return NextResponse.json(
            { error: 'Item not found' },
            { status: 404 }
          );
        }

        // Create IssuedItem with the user who accepts as issuedBy
        const issuedItem = new IssuedItem({
          itemId: item._id,
          itemCode: request.itemId,
          itemName: request.itemName,
          issuedQuantity: request.requestedQuantity,
          unitPrice: request.unitPrice || item.unitPrice,
          issuedTo: request.requestedBy,
          issueDate: request.issueDate || new Date(),
          purpose: request.useFor,
          issuedBy: auth.username, // The user who accepts the request
          issuedByUserId: auth.userId,
          approvalStatus: 'Pending', // Waiting for approver
          warehouseLocation: request.location,
          dateRecorded: request.dateRecorded || new Date(),
          status: 'Active',
        });

        await issuedItem.save();

        // Reduce item quantity using safe inventory manager
        const inventoryResult = await reduceInventory(item._id, request.requestedQuantity);
        
        if (!inventoryResult.success) {
          // Revert the IssuedItem creation if inventory reduction failed
          await IssuedItem.deleteOne({ _id: issuedItem._id });
          return NextResponse.json(
            { error: `Failed to reduce inventory: ${inventoryResult.message}` },
            { status: 400 }
          );
        }
      } catch (error: any) {
        return NextResponse.json(
          { error: `Failed to create issued item: ${error.message}` },
          { status: 500 }
        );
      }
    }

    request.status = status;
    if (status === 'Rejected' && denyReason) {
      request.denyReason = denyReason;
    }
    await request.save();

    return NextResponse.json(request);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update request' },
      { status: 500 }
    );
  }
}

// DELETE request
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const auth = await verifyAuth(req);
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'Invalid request ID' },
        { status: 400 }
      );
    }

    const request = await Request.findById(id);
    if (!request) {
      return NextResponse.json(
        { error: 'Request not found' },
        { status: 404 }
      );
    }

    // Only allow deletion by requester or admin
    if (!auth.isAdmin && request.requestedByUserId !== auth.userId) {
      return NextResponse.json(
        { error: 'Unauthorized. You can only delete your own requests.' },
        { status: 403 }
      );
    }

    await Request.findByIdAndDelete(id);

    return NextResponse.json({ message: 'Request deleted successfully' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to delete request' },
      { status: 500 }
    );
  }
}
