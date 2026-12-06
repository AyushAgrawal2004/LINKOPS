const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const ALLOWED_AVATAR_STYLES = [
  'croodles',
  'notionists',
  'lorelei',
  'openPeeps',
  'miniavs',
  'micah',
];

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  avatarStyle: {
    type: String,
    enum: ALLOWED_AVATAR_STYLES,
    default: 'croodles',
  },
  avatarSeed: {
    type: String,
    trim: true,
    maxlength: [100, 'Avatar seed cannot exceed 100 characters'],
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
module.exports.ALLOWED_AVATAR_STYLES = ALLOWED_AVATAR_STYLES;
