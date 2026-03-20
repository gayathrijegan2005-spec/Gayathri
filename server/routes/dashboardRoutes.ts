import express from 'express';
import { getDashboardConfig, saveDashboardConfig } from '../controllers/dashboardController.js';

const router = express.Router();

router.route('/')
  .get(getDashboardConfig)
  .post(saveDashboardConfig);

export default router;
