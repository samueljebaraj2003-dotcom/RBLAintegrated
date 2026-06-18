const mongoose = require('mongoose');
const path = require('path');
const Category = require('../models/category');
const Product = require('../models/Product');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function removeBamboo() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI is not defined in the environment variables');
        }
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find the Bamboo category (case-insensitive)
        const bambooCategory = await Category.findOne({ name: { $regex: /^bamboo$/i } });
        if (!bambooCategory) {
            console.log('Bamboo category not found in database.');
        } else {
            console.log(`Found Bamboo category: ${bambooCategory.name} (${bambooCategory._id})`);
            
            // Count products in this category
            const productCount = await Product.countDocuments({ category: bambooCategory._id });
            console.log(`Number of products in Bamboo category: ${productCount}`);
            
            if (productCount > 0) {
                const products = await Product.find({ category: bambooCategory._id });
                console.log('Products currently in Bamboo category:', products.map(p => p.name));
                
                // Update products to unset category field
                const updateRes = await Product.updateMany({ category: bambooCategory._id }, { $unset: { category: "" } });
                console.log(`Updated ${updateRes.modifiedCount} products to remove category link.`);
            }
            
            // Delete the category
            await Category.findByIdAndDelete(bambooCategory._id);
            console.log('Successfully deleted Bamboo category from database.');
        }

    } catch (error) {
        console.error('Error removing Bamboo category:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

removeBamboo();
