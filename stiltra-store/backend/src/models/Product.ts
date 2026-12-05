
import mongoose, { Document, Schema } from "mongoose";

export interface IProduct extends Document {
    name: string;
    slug: string;
    category: string;
    audience: "men" | "women";
    price: number;
    originalPrice?: number;
    image: string;
    images: string[];
    description: string;
    sizes: string[];
    colors: string[];
    isNewArrival: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        audience: {
            type: String,
            required: true,
            enum: ["men", "women"],
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        originalPrice: {
            type: Number,
            min: 0,
        },

        image: {
            type: String,
            required: true,
            trim: true,
        },

        images: {
            type: [String],
            default: [],
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        sizes: {
            type: [String],
            default: [],
        },

        colors: {
            type: [String],
            default: [],
        },

        isNewArrival: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

const Product =
    mongoose.models.Product ||
    mongoose.model<IProduct>("Product", productSchema);

export default Product;
