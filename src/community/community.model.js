// src/models/Community.js
import mongoose from 'mongoose';

const CommunitySchema = new mongoose.Schema({
  name:             { type: String, required: true, unique: true, trim: true },
  description:      { type: String, default: '', trim: true },
  department:       { type: String, default: '', trim: true },
  adminId:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  communityPicture: { type: String, default: 'https://placehold.co/80x80?text=Community' },
  participants:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt:        { type: Date, default: Date.now },
  updatedAt:        { type: Date, default: Date.now }
});

export default mongoose.model('Community', CommunitySchema);
