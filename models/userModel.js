import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxLength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minLength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  userType: {
    type: String,
    required: [true, 'User type is required'],
    enum: ['worker', 'owner', 'admin'],
    default: 'owner'
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: function() {
        return this.userType === 'worker';
      }
    }
  },
  // Worker-specific fields
  workerType: {
    type: String,
    required: function() {
      return this.userType === 'worker';
    },
    enum: ['plumber', 'electrician', 'carpenter', 'painter', 'mason', 'cleaner', 'gardener', 'mechanic', 'other'],
    trim: true
  },
  dailyCharge: {
    type: Number,
    required: function() {
      return this.userType === 'worker';
    },
    min: [0, 'Daily charge cannot be negative']
  },
  photo: {
    type: String,
    default: 'default-avatar.jpg'
  },
  experience: {
    type: Number,
    default: 0,
    min: [0, 'Experience cannot be negative']
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create geospatial index for location-based queries
userSchema.index({ location: '2dsphere' });

// Index for faster queries
userSchema.index({ userType: 1 });
userSchema.index({ workerType: 1 });
userSchema.index({ isActive: 1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash password if it's been modified
  if (!this.isModified('password')) {
    return next();
  }
  
  // Hash password with cost of 12
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  let completion = 0;
  const fields = ['name', 'email', 'phone', 'address'];
  
  if (this.userType === 'worker') {
    fields.push('workerType', 'dailyCharge');
  }
  
  fields.forEach(field => {
    if (this[field]) completion += 1;
  });
  
  if (this.photo && this.photo !== 'default-avatar.jpg') completion += 1;
  
  return Math.round((completion / (fields.length + 1)) * 100);
});

// Method to get workers within specified distance
userSchema.statics.findWorkersNearby = function(coordinates, maxDistance = 3000) {
  return this.find({
    userType: 'worker',
    isActive: true,
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates
        },
        $maxDistance: maxDistance
      }
    }
  }).select('-password');
};

const User = mongoose.model('User', userSchema);

export default User;