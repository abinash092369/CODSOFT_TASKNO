import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ILoginHistory {
  ip: string;
  userAgent: string;
  timestamp: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  role: 'customer' | 'admin' | 'vendor' | 'delivery' | 'superadmin';
  address?: IAddress;
  avatar?: string;
  isVerified: boolean;
  isActive: boolean;
  failedLoginAttempts: number;
  lockUntil?: Date;
  refreshTokens: string[];
  lastLogin?: Date;
  loginHistory: ILoginHistory[];
  googleId?: string;
  verificationToken?: string;
  verificationTokenExpires?: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  comparePassword(candidate: string): Promise<boolean>;
  toSafeObject(): {
    id: any;
    name: string;
    email: string;
    role: string;
    address?: IAddress;
    avatar?: string;
    isVerified: boolean;
    isActive: boolean;
    lastLogin?: Date;
  };
}

const addressSchema = new Schema<IAddress>(
  {
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  { _id: false }
);

const loginHistorySchema = new Schema<ILoginHistory>(
  {
    ip: String,
    userAgent: String,
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: { type: String, minlength: 6 },
    role: { 
      type: String, 
      enum: ['customer', 'admin', 'vendor', 'delivery', 'superadmin'], 
      default: 'customer' 
    },
    address: addressSchema,
    avatar: String,
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: Date,
    refreshTokens: [{ type: String }],
    lastLogin: Date,
    loginHistory: [loginHistorySchema],
    googleId: String,
    verificationToken: String,
    verificationTokenExpires: Date,
    resetPasswordToken: String,
    resetPasswordExpires: Date
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(this: any, next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate: string): Promise<boolean> {
  if (!this.password) return Promise.resolve(false);
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    address: this.address,
    avatar: this.avatar,
    isVerified: this.isVerified,
    isActive: this.isActive,
    lastLogin: this.lastLogin
  };
};

const User = mongoose.model<IUser>('User', userSchema);
export default User;
