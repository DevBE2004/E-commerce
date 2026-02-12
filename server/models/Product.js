const mongoose = require("mongoose");
var productSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            require: true,
            trim: true//bỏ dấu cách ở 2 đầu
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },
        description: {
            type: Array,
            require: true
        },
        brand: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        category: {
            type: String,
            require: true
        },
        quantity: {
            type: Number,
            default: 0
        },
        sold: {
            type: Number,
            default: 0
        },
        images: {
            type: Array,
        },
        color: {
            type: String,
        },
        ratings: [
            {
                star: { type: Number },
                postBy: { type: mongoose.Types.ObjectId, ref: 'User' },
                comment: { type: String }
            }
        ],
        totalRatings: {
            type: Number,
            default: 0,
        }

    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Product", productSchema);