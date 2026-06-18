const mongoose = require('mongoose');
const Category = require('../models/category');
require('dotenv').config();

const categoriesToSeed = [
    'Bag',
    'Bedsheet',
    'Cupcoaster',
    'Napkin',
    'Paperfile',
    'Towels'
];

async function seedCategories() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        console.log('Checking existing categories...');
        const existingCategories = await Category.find();
        console.log('Existing categories in DB:', existingCategories.map(c => c.name));

        for (const name of categoriesToSeed) {
            const exists = existingCategories.some(c => c.name.toLowerCase() === name.toLowerCase());
            if (!exists) {
                const category = new Category({ name });
                await category.save();
                console.log(`Successfully seeded category: ${name}`);
            } else {
                console.log(`Category already exists: ${name}`);
            }
        }

        const finalCategories = await Category.find();
        console.log('\nFinal categories list in DB:');
        finalCategories.forEach(c => {
            console.log(`- ${c.name} (${c._id})`);
        });

    } catch (error) {
        console.error('Error seeding categories:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
}

seedCategories();
