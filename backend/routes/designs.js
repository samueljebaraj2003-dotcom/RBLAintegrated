// Architect: SP
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const fetch = require('node-fetch');
const Design = require('../models/Design');

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// ------------------ SAVE DESIGN ------------------
// Handles both POST /api/designs and POST /api/designs/save
const saveDesignHandler = async (req, res) => {
  try {
    const { title, description, imageBase64, image, config, type } = req.body;

    // 1. Handling Abirami's customizer style (saves a local PNG file)
    if (imageBase64) {
      const base64Data = imageBase64.replace(/^data:image\/png;base64,/, "").replace(/\s/g, "");
      const filename = `design-${Date.now()}.png`;
      const filePath = path.join(uploadsDir, filename);

      fs.writeFileSync(filePath, base64Data, "base64");

      // Save to database
      const newDesign = new Design({
        title: title || type,
        description: description || `Custom ${title || type} design`,
        fileUrl: `/uploads/${filename}`,
        image: imageBase64, // Keep base64 if needed
        type: title || type || 'custom'
      });

      await newDesign.save();
      return res.json({ message: "✅ Design saved successfully", design: newDesign });
    }

    // 2. Handling Preethi's customizer style (saves configuration + canvas image to DB)
    if (image && type) {
      const newDesign = new Design({
        image,
        config,
        type,
        title: title || `${type} design`,
        description: description || `Custom ${type} design`
      });

      const saved = await newDesign.save();
      return res.json(saved);
    }

    return res.status(400).json({ error: "Invalid design data format" });
  } catch (error) {
    console.error("Error saving design:", error);
    res.status(500).json({ error: "Failed to save design", message: error.message });
  }
};

router.post('/', saveDesignHandler);
router.post('/save', saveDesignHandler);

// ------------------ GET DESIGNS ------------------
// Handles GET /api/designs (with optional ?type=...)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    // Retrieve all designs, sorted by newest
    const designs = await Design.find(filter).sort({ createdAt: -1 });
    res.json(designs);
  } catch (error) {
    console.error("Error fetching designs:", error);
    res.status(500).json({ error: "Failed to fetch designs", message: error.message });
  }
});

// ------------------ DELETE DESIGN ------------------
// Handles POST /api/designs/delete and DELETE /api/designs/:id
const deleteDesignHandler = async (req, res) => {
  try {
    const id = req.params.id || req.body.id;
    if (!id) {
      return res.status(400).json({ error: "Missing design ID" });
    }

    const deleted = await Design.findByIdAndDelete(id);
    if (deleted) {
      // If there is a local file, we can optionally delete it
      if (deleted.fileUrl) {
        const filePath = path.join(__dirname, '..', deleted.fileUrl);
        if (fs.existsSync(filePath)) {
          try {
            fs.unlinkSync(filePath);
          } catch (err) {
            console.error("Failed to delete local image file:", err);
          }
        }
      }
      res.json({ success: true, deleted: true });
    } else {
      res.status(404).json({ success: false, deleted: false, message: "Design not found" });
    }
  } catch (error) {
    console.error("Error deleting design:", error);
    res.status(500).json({ error: "Failed to delete design", message: error.message });
  }
};

router.post('/delete', deleteDesignHandler);
router.delete('/:id', deleteDesignHandler);

// ------------------ GENERATE IMAGE (POLLINATIONS) ------------------
// Handles POST /api/designs/generate
router.post('/generate', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  try {
    console.log("👉 Sending prompt to Pollinations image generation:", prompt);
    const POL_URL = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.trim())}`;
    const response = await axios.get(POL_URL, { responseType: "arraybuffer" });
    const base64Image = `data:image/png;base64,${Buffer.from(response.data).toString("base64")}`;
    return res.json({ image: base64Image });
  } catch (err) {
    console.error("❌ AI Generation Exception:", err.message);
    return res.status(500).json({ error: "AI Generation failed", detail: err.message });
  }
});

// ------------------ IMAGE PROXY ------------------
// Handles GET /api/designs/proxy?url=...
router.get('/proxy', async (req, res) => {
  try {
    const url = req.query.url;
    if (!url) {
      return res.status(400).json({ error: "Missing URL parameter" });
    }

    const response = await fetch(url);
    const buffer = await response.arrayBuffer();

    res.set("Content-Type", response.headers.get("content-type") || "image/png");
    res.set("Access-Control-Allow-Origin", "*");
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error("Proxy error:", err);
    res.status(500).json({ error: "Failed to fetch resource" });
  }
});

module.exports = router;
