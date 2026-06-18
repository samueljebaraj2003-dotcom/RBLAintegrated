const mongoose = require('mongoose');
const dotenv = require('dotenv');
const dns = require('dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);
dotenv.config();

const Product = require('../models/Product');
const Category = require('../models/category');

async function listAll() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB.');

        const products = await Product.find({}).populate('category', 'name');
        console.log('\n--- ALL PRODUCTS IN DATABASE ---');
        products.forEach(p => {
            console.log({
                id: p._id,
                name: p.name,
                store: p.store,
                category: p.category ? p.category.name : 'None',
                image_url: p.image_url,
                images: p.images
            });
        });
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

listAll();
