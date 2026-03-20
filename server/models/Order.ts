import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country: 'United States' | 'Canada' | 'Australia' | 'Singapore' | 'Hong Kong';
  product: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: 'Pending' | 'In progress' | 'Completed';
  createdBy: string;
  orderDate: Date;
}

const OrderSchema: Schema = new Schema({
  firstName: { type: String, required: [true, 'Please fill the field'] },
  lastName: { type: String, required: [true, 'Please fill the field'] },
  email: { 
    type: String, 
    required: [true, 'Please fill the field'],
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  phone: { 
    type: String, 
    required: [true, 'Please fill the field'],
    validate: {
      validator: function(v: string) {
        return /^\d{10}$/.test(v);
      },
      message: props => `${props.value} is not a valid 10-digit phone number!`
    }
  },
  street: { type: String },
  city: { type: String },
  state: { type: String },
  postalCode: { type: String },
  country: { 
    type: String, 
    enum: ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'],
    default: 'United States'
  },
  product: { type: String, required: [true, 'Please fill the field'] },
  quantity: { type: Number, required: [true, 'Please fill the field'], min: [1, 'Quantity must be at least 1'] },
  unitPrice: { type: Number, required: [true, 'Please fill the field'] },
  totalAmount: { type: Number },
  status: { 
    type: String, 
    enum: ['Pending', 'In progress', 'Completed'], 
    default: 'Pending' 
  },
  createdBy: { type: String, required: [true, 'Please fill the field'] },
  orderDate: { type: Date, default: Date.now }
});

// Auto-calculate totalAmount before saving
OrderSchema.pre<IOrder>('save', function(this: IOrder) {
  this.totalAmount = this.quantity * this.unitPrice;
});

export default mongoose.model<IOrder>('Order', OrderSchema);
