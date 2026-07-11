import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  category: 'Tents & Shelter' | 'Backpacks' | 'Cookware' | 'Apparel' | 'Footwear' | 'Accessories';
  price: number;
  image: string;
  stock: number;
  rating: number;
  tags?: string[];
  featured: boolean;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Tents & Shelter',
        'Backpacks',
        'Cookware',
        'Apparel',
        'Footwear',
        'Accessories'
      ],
      index: true
    },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    stock: { type: Number, required: true, default: 0, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    tags: [{ type: String }],
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Product = mongoose.model<IProduct>('Product', productSchema);
export default Product;
