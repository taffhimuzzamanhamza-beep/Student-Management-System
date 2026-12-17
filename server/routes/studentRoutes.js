const express = require('express');
const {
  createStudent,
  getAllStudents,
  getMyStudentRecord,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect all student routes with JWT authentication middleware
router.use(protect);

// Student's own record endpoint (must be before /:id)
router.get('/me', getMyStudentRecord);

// Admin views all students; Student receives only their own record
router.get('/', getAllStudents);
router.get('/:id', getStudentById);

// Only Admin can create, update, and delete student records
router.post('/', authorize('admin'), createStudent);
router.put('/:id', authorize('admin'), updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);

module.exports = router;
