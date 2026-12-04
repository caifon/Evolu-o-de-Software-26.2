const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema(
  {
    number: {
      type: Number,
      required: true,
      min: 1
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    videoType: {
      type: String,
      enum: ['upload', 'url', 'text'],
      default: 'text'
    },
    videoPath: {
      type: String,
      default: ''
    },
    videoUrl: {
      type: String,
      default: ''
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    topic: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    lessons: [lessonSchema]
  },
  { timestamps: true }
);

courseSchema.index({ instructor: 1, createdAt: -1 });
courseSchema.index({ students: 1, createdAt: -1 });

module.exports = mongoose.model('Course', courseSchema);
