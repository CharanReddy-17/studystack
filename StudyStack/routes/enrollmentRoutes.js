const express = require('express');
const {
  enrollInCourse,
  unenrollFromCourse,
  getMyEnrollments,
  getCourseEnrollments,
  updateProgress
} = require('../controllers/enrollmentController');
const { protect, requireInstructor } = require('../middlewares/auth');
const { validateEnrollment } = require('../middlewares/validate');

const router = express.Router();

// Student routes (require login)
router.post('/', protect, validateEnrollment, enrollInCourse);
router.get('/my', protect, getMyEnrollments);
router.delete('/:courseId', protect, unenrollFromCourse);
router.patch('/:courseId/progress', protect, updateProgress);

// Instructor route
router.get('/course/:courseId', protect, requireInstructor, getCourseEnrollments);

module.exports = router;
