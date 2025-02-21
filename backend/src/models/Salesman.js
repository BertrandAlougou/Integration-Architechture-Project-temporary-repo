const mongoose = require('mongoose');

// Salesman Schema
const SalesmanSchema = new mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String, required: true },
    sid: { type: Number, required: true, unique: true },
    records: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SocialPerformanceRecord' }],
});

// Salesman Model
const Salesman = mongoose.model('Salesman', SalesmanSchema);

module.exports = Salesman;
