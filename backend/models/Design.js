// Architect: SP
const mongoose = require('mongoose');

const DesignSchema = new mongoose.Schema(
  {
    title: { type: String },
    description: { type: String },
    fileUrl: { type: String },    // Path to image stored on the server filesystem
    image: { type: String },      // Base64 image data
    config: { type: Object },     // Configuration containing positions, colors, stickers
    type: { type: String, required: true }, // 'bag', 'paperfile', 'towel', 'bedsheet', 'napkin', 'cupcoaster'
  },
  { timestamps: true }
);

module.exports = mongoose.models.Design || mongoose.model('Design', DesignSchema);
