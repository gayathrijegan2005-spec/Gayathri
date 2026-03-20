import mongoose, { Schema, Document } from 'mongoose';

export interface IDashboard extends Document {
  layout: any[];
  widgets: any[];
  createdAt: Date;
}

const DashboardSchema: Schema = new Schema({
  layout: { type: Array, required: [true, 'Please fill the field'] },
  widgets: { type: Array, required: [true, 'Please fill the field'] },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IDashboard>('Dashboard', DashboardSchema);
