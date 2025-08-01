// src/models/Comment.js
import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema({
  threadId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Thread', required: true },
  authorId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
  content:    { type: String, required: true, trim: true },
  createdAt:  { type: Date, default: Date.now },
  updatedAt:  { type: Date, default: Date.now }
});

export default mongoose.model('Comment', CommentSchema);
