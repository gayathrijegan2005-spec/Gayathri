import { Request, Response } from 'express';
import Order from '../models/Order.js';

// @desc    Create new order
// @route   POST /api/orders
export const createOrder = async (req: Request, res: Response) => {
  try {
    console.log("Data received:", req.body);

    const {
      firstName,
      lastName,
      email,
      phone,
      product,
      quantity,
      unitPrice,
      status,
      createdBy,
      street,
      city,
      state,
      postalCode,
      country
    } = req.body;

    if (!firstName || !lastName || !email || !phone || !product) {
      return res.status(400).json({
        success: false,
        message: "Please fill the field"
      });
    }

    const totalAmount = quantity * unitPrice;

    const newOrder = new Order({
      firstName,
      lastName,
      email,
      phone,
      product,
      quantity,
      unitPrice,
      totalAmount,
      status,
      createdBy,
      street,
      city,
      state,
      postalCode,
      country
    });

    await newOrder.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: newOrder
    });

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
export const getOrders = async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({}).sort({ orderDate: -1 });
    res.status(200).json({
      success: true,
      message: 'Orders fetched successfully',
      data: orders
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null
    });
  }
};

// @desc    Update order
// @route   PUT /api/orders/:id
export const updateOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        data: null
      });
    }

    // Update fields
    Object.assign(order, req.body);
    
    // Recalculate totalAmount if quantity or unitPrice changed
    if (req.body.quantity || req.body.unitPrice) {
      order.totalAmount = order.quantity * order.unitPrice;
    }

    const updatedOrder = await order.save();
    res.status(200).json({
      success: true,
      message: 'Order updated successfully',
      data: updatedOrder
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Validation error',
      data: null
    });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
export const deleteOrder = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = await Order.findByIdAndDelete(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
      data: null
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null
    });
  }
};
