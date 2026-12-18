const mongoose = require('mongoose');
const Resource = require('../models/Resource');

const FIELDS = ['name', 'service', 'region', 'monthlyCost', 'status', 'owner'];

// Only allow known fields from the request body (prevents mass-assignment).
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const httpError = (status, message) => Object.assign(new Error(message), { status });

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid resource id');
};

exports.list = async (req, res, next) => {
  try {
    const { service, status, q } = req.query;
    const filter = {};
    if (service) filter.service = String(service);
    if (status) filter.status = String(status);
    if (q) filter.name = { $regex: escapeRegex(String(q)), $options: 'i' };
    const items = await Resource.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const doc = await Resource.create(pick(req.body));
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    checkId(req.params.id);
    // runValidators: Mongoose skips validators on update queries unless this is set.
    const doc = await Resource.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!doc) throw httpError(404, 'Resource not found');
    res.json(doc);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const doc = await Resource.findByIdAndDelete(req.params.id);
    if (!doc) throw httpError(404, 'Resource not found');
    res.status(204).end();
  } catch (err) {
    next(err);
  }
};

// Total monthly cost per service, ignoring terminated resources.
exports.summary = async (req, res, next) => {
  try {
    const byService = await Resource.aggregate([
      { $match: { status: { $ne: 'terminated' } } },
      { $group: { _id: '$service', total: { $sum: '$monthlyCost' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    const grandTotal = byService.reduce((sum, s) => sum + s.total, 0);
    res.json({ grandTotal, byService });
  } catch (err) {
    next(err);
  }
};
