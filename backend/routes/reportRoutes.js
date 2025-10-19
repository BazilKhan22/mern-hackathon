import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { 
    uploadReport, 
    getReports, 
    getReportById,
    deleteReport 
} from '../controllers/reportController.js';

const router = express.Router();

router.post('/upload', protect, uploadReport);
router.get('/', protect, getReports);
router.get('/:id', protect, getReportById);
router.delete('/:id', protect, deleteReport);

export default router;