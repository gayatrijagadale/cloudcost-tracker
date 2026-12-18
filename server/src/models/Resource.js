const mongoose = require('mongoose');

const SERVICES = ['EC2', 'S3', 'RDS', 'Lambda', 'VPC', 'CloudWatch', 'Other'];
const STATUSES = ['running', 'stopped', 'terminated'];

const resourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    service: {
      type: String,
      required: [true, 'Service is required'],
      enum: { values: SERVICES, message: 'Service must be one of: ' + SERVICES.join(', ') },
    },
    region: { type: String, required: [true, 'Region is required'], trim: true },
    monthlyCost: {
      type: Number,
      required: [true, 'Monthly cost is required'],
      min: [0, 'Monthly cost cannot be negative'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'running',
    },
    owner: { type: String, trim: true, maxlength: [60, 'Owner must be at most 60 characters'] },
  },
  { timestamps: true }
);

resourceSchema.index({ service: 1, status: 1 });

module.exports = mongoose.model('Resource', resourceSchema);
module.exports.SERVICES = SERVICES;
module.exports.STATUSES = STATUSES;
