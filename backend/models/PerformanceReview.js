const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewPeriod: {
      type: String, // e.g. "Q1 2025", "Annual 2024"
      required: true,
    },
    // Ratings 1–5 for each area
    ratings: {
      productivity:    { type: Number, min: 1, max: 5, required: true },
      communication:   { type: Number, min: 1, max: 5, required: true },
      teamwork:        { type: Number, min: 1, max: 5, required: true },
      punctuality:     { type: Number, min: 1, max: 5, required: true },
      technicalSkills: { type: Number, min: 1, max: 5, required: true },
    },
    // Average of all ratings (auto-computed)
    overallScore: {
      type: Number,
    },
    strengths: {
      type: String,
      trim: true,
    },
    improvements: {
      type: String,
      trim: true,
    },
    managerComments: {
      type: String,
      trim: true,
    },
    // Employee can acknowledge they've seen the review
    acknowledgedByEmployee: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Auto-compute overallScore before saving
reviewSchema.pre('save', function (next) {
  const { productivity, communication, teamwork, punctuality, technicalSkills } = this.ratings;
  this.overallScore = ((productivity + communication + teamwork + punctuality + technicalSkills) / 5).toFixed(1);
  next();
});

module.exports = mongoose.model('PerformanceReview', reviewSchema);
