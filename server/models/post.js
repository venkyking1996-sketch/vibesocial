const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  userId: { type: String, required: true },     // ID of the post creator
  content: { type: String, default: "" },       // text content
  image: { type: String, default: "" },         // optional image URL
  likes: { type: Array, default: [] },          // array of userIds who liked
  comments: [
    {
      userId: String,
      comment: String,
      createdAt: { type: Date, default: Date.now }
    }
  ],
}, { timestamps: true });

module.exports = mongoose.model("Post", postSchema);