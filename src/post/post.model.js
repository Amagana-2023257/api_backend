// src/models/Post.js
import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  content:      { type: String, required: true, trim: true },
  authorId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postImageUrl: { type: String, default: null },
  createdAt:    { type: Date, default: Date.now },
  updatedAt:    { type: Date, default: Date.now }
});

export default mongoose.model('Post', PostSchema);
