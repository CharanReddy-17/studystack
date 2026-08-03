const Course = require('../models/Course');

const getCourses = async (req, res, next) => {
  try {
    const { search, category, level, page = 1, limit = 12 } = req.query;

    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (level) filter.level = level;

    let query;
    if (search) {
      query = Course.find({ ...filter, $text: { $search: search } });
    } else {
      query = Course.find(filter);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [courses, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Course.countDocuments(filter)
    ]);

    res.json({
      courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    next(error);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    error.statusCode = 400;
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    error.statusCode = 400;
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json({ message: 'Course deleted successfully', course });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse
};
