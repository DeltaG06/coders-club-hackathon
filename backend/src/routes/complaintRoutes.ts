import { Router } from 'express';
import {
    getAllComplaints,
    getComplaintById,
    submitComplaint,
    updateComplaintStatus,
} from '../controllers/complaintController';

const router = Router();

router.route('/').get(getAllComplaints).post(submitComplaint);
router.get('/:id', getComplaintById);
router.patch('/:id/status', updateComplaintStatus);

export default router;
