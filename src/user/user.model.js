// src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new mongoose.Schema({
  username:   { type: String, required: true, unique: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true },
  name:       { type: String, default: '' },
  surname:    { type: String, default: '' },
  bio:        { type: String, default: '' },
  dateOfBirth:{ type: Date },
  profilePicture: { type: String, default: '' },
  role:       { type: String, enum: ['USER','ADMIN'], default: 'USER' },
  status:     { type: Boolean, default: true },
  followers:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt:  { type: Date, default: Date.now },
  joinedAt:   { type: Date, default: Date.now }
});

// Hashear password antes de guardar
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch(err) {
    next(err);
  }
});

// Método para comparar password
UserSchema.methods.matchPassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', UserSchema);
