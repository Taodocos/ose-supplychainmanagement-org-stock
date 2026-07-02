import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import IssuedItem from '@/lib/models/IssuedItem';
import { verifyAuth } from '@/lib/auth';

// GET all approvals (pending, approved, rejected) for the logged-in approver or admin
export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const auth = await verifyAuth(req);
    if (!auth || (!auth.isApprover && !auth.isAdmin)) {
      return NextResponse.json(
        { error: 'Unauthorized. Only approvers and admins can view approvals.' },
        { status: 403 }
      );
    }

    let query: any = {};
    
    // If user is not admin, filter by their location
    if (!auth.isAdmin) {
      query.warehouseLocation = auth.location;
    }

    // Get all approvals for the approver or admin
    const allApprovals = await IssuedItem.find(query).sort({ createdAt: -1 });

    return NextResponse.json(allApprovals);
  } catch (error) {
    console.error('Failed to fetch approvals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch approvals' },
      { status: 500 }
    );
  }
}
