const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be 0 or greater']
    },
    instructor: {
      type: String,
      required: [true, 'Instructor name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Web Development', 'Data Science', 'Mobile Development', 'DevOps', 'Cybersecurity', 'AI/ML', 'Database', 'Other'],
      default: 'Other'
    },
    duration: {
      type: String,
      default: 'Self-paced'
    },
    thumbnail: {
      type: String,
      default: ''
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Full-text search index
courseSchema.index({ title: 'text', description: 'text', instructor: 'text' });

module.exports = mongoose.model('Course', courseSchema, 'Courses');
