const mongoose = require('mongoose');

// Social Performance Record Schema
const SocialPerformanceRecordSchema = new mongoose.Schema({
    leadership: { type: Number, required: true },
    openness: { type: Number, required: true },
    behaviour: { type: Number, required: true },
    attitude: { type: Number, required: true },
    communication: { type: Number, required: true },
    integrity: { type: Number, required: true },
    year: { type: Number, required: true },
});

// Social Performance Record Model
const SocialPerformanceRecord = mongoose.model('SocialPerformanceRecord', SocialPerformanceRecordSchema);

module.exports = SocialPerformanceRecord;
