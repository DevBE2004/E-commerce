const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema({
    products: [
        {
            product: {
                type: mongoose.Types.ObjectId, ref: "Product",

            },
            count: Number,
            color: String,
        }
    ],
    status: {
        type: String,
        default: 'Processing',
        enum: ['Cancelled', 'Processing', 'Successed']
    },
    total: Number,
    coupon: { type: mongoose.Types.ObjectId, ref: 'Coupon' },
    orderBy: {
        type: mongoose.Types.ObjectId,
        ref: 'User'
    },
});

//Export the model
module.exports = mongoose.model('Order', orderSchema);