import { Request, Response } from 'express';
import Dashboard from '../models/Dashboard.js';

// @desc    Get dashboard config
// @route   GET /api/dashboard-config
export const getDashboardConfig = async (req: Request, res: Response) => {
  try {
    const config = await Dashboard.findOne().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: 'Dashboard config fetched successfully',
      data: config
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      data: null
    });
  }
};

// @desc    Save dashboard config
// @route   POST /api/dashboard-config
export const saveDashboardConfig = async (req: Request, res: Response) => {
  try {
    const { layout, widgets } = req.body;
    
    if (!layout || !widgets) {
      return res.status(400).json({
        success: false,
        message: 'Layout and widgets are required',
        data: null
      });
    }

    const config = new Dashboard({ layout, widgets });
    const savedConfig = await config.save();
    
    res.status(201).json({
      success: true,
      message: 'Dashboard config saved successfully',
      data: savedConfig
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Validation error',
      data: null
    });
  }
};
