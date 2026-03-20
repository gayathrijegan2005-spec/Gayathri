import { Request, Response } from 'express';

// @desc    Calculate AI Analytics
// @route   POST /api/analytics
export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const orders = req.body;

    if (!Array.isArray(orders)) {
      return res.status(400).json({
        success: false,
        message: 'Input must be an array of order data',
        data: null
      });
    }

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No data to analyze',
        data: {
          totalRevenue: 0,
          averageOrderValue: 0,
          statusCounts: { "Pending": 0, "In progress": 0, "Completed": 0 },
          topProduct: "N/A",
          chartData: []
        }
      });
    }

    // 1. Calculate total revenue
    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

    // 2. Calculate average order value
    const averageOrderValue = totalRevenue / orders.length;

    // 3. Count orders by status
    const statusCounts = {
      "Pending": 0,
      "In progress": 0,
      "Completed": 0
    };
    orders.forEach(order => {
      if (statusCounts.hasOwnProperty(order.status)) {
        statusCounts[order.status as keyof typeof statusCounts]++;
      }
    });

    // 4. Find top-selling product (highest quantity)
    const productStats: { [key: string]: { quantity: number, revenue: number } } = {};
    orders.forEach(order => {
      if (!productStats[order.product]) {
        productStats[order.product] = { quantity: 0, revenue: 0 };
      }
      productStats[order.product].quantity += (order.quantity || 0);
      productStats[order.product].revenue += (order.totalAmount || 0);
    });

    let topProduct = "N/A";
    let maxQuantity = -1;
    for (const product in productStats) {
      if (productStats[product].quantity > maxQuantity) {
        maxQuantity = productStats[product].quantity;
        topProduct = product;
      }
    }

    // 5. Group sales by product for chart data
    const chartData = Object.keys(productStats).map(product => ({
      product,
      totalSales: productStats[product].revenue
    }));

    res.status(200).json({
      success: true,
      message: 'Analytics calculated successfully',
      data: {
        totalRevenue,
        averageOrderValue,
        statusCounts,
        topProduct,
        chartData
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Server error during analytics calculation',
      data: null
    });
  }
};
