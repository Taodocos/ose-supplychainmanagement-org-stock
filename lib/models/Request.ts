import mongoose, { Schema, Document } from 'mongoose';

export interface IRequest extends Document {
  itemId: string;
  itemCode?: string;
  itemName: string;
  category: string;
  requestedQuantity: number;
  unitPrice?: number;
  requestedBy: string;
  requestedByUserId: string;
  department: string;
  numberOfPatients?: number;
  typeOfPatient?: string;
  useFor: string;
  location: string;
  issueDate?: Date;
  dateRecorded?: Date;
  status: 'Unseen' | 'Seen' | 'Approved' | 'Rejected';
  notes?: string;
  denyReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequest>(
  {
    itemId: { type: String, required: true },
    itemCode: { type: String },
    itemName: { type: String, required: true },
    category: { type: String, required: true },
    requestedQuantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number },
    requestedBy: { type: String, required: true },
    requestedByUserId: { type: String, required: true },
    department: { type: String, required: true },
    numberOfPatients: { type: Number },
    typeOfPatient: { type: String },
    useFor: { type: String, required: true },
    location: { type: String, required: false },
    issueDate: { type: Date },
    dateRecorded: { type: Date },
    status: {
      type: String,
      enum: ['Unseen', 'Seen', 'Approved', 'Rejected'],
      default: 'Unseen'
    },
    notes: { type: String },
    denyReason: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Request || mongoose.model<IRequest>('Request', RequestSchema);
