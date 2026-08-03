const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// POST /api/enrollments  — student enrolls in a course
const enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const studentId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const existing = await Enrollment.findOne({ student: studentId, course: courseId });
    if (existing) {
      return res.status(409).json({ error: 'You are already enrolled in this course' });
    }

    const enrollment = await Enrollment.create({ student: studentId, course: courseId });
    const populated = await enrollment.populate('course', 'title instructor category price thumbnail');

    res.status(201).json({ message: 'Enrolled successfully', enrollment: populated });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/enrollments/:courseId  — student unenrolls
const unenrollFromCourse = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOneAndDelete({
      student: req.user.id,
      course: req.params.courseId
    });

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    res.json({ message: 'Unenrolled successfully' });
  } catch (error) {
    next(error);
  }
};

// GET /api/enrollments/my  — get all of the logged-in student's enrollments
const getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user.id })
      .populate('course', 'title instructor category price thumbnail level duration description')
      .sort({ createdAt: -1 });

    res.json({ enrollments, total: enrollments.length });
  } catch (error) {
    next(error);
  }
};

// GET /api/enrollments/course/:courseId  — instructor sees students enrolled in their course
const getCourseEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email')
      .sort({ createdAt: -1 });

    res.json({ enrollments, total: enrollments.length });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/enrollments/:courseId/progress  — student updates progress
const updateProgress = async (req, res, next) => {
  try {
    const { progress } = req.body;
    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ error: 'Progress must be a number between 0 and 100' });
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { student: req.user.id, course: req.params.courseId },
      {
        progress,
        completedAt: Number(progress) === 100 ? new Date() : null
      },
      { new: true }
    ).populate('course', 'title');

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    res.json({ message: 'Progress updated', enrollment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  enrollInCourse,
  unenrollFromCourse,
  getMyEnrollments,
  getCourseEnrollments,
  updateProgress
};
