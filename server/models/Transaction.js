const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    amount: { type: Number, required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    categoryId: { type: String, required: true },
    date: { type: Date, required: true },
    note: { type: String },
    paymentMethod: { type: String, enum: ['cash', 'gpay'], default: 'cash' },
    proofImage: { type: String }, // Base64 string
    dealer: { type: String },
    productName: { type: String },
    purchaser: { type: String },
    createdAt: { type: Date, default: Date.now }
});

// Transform _id to id for frontend compatibility
transactionSchema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        delete ret._id;
    }
});

module.exports = mongoose.model('Transaction', transactionSchema);
