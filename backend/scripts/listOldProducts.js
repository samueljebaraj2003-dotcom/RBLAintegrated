const mongoose = require('mongoose');
const dns = require('dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

const Product = require('../models/Product');
const Category = require('../models/category');

const MONGO_URI = "mongodb+srv://2301722037024:GHtWORpsyIfySaSv@cluster0.ghloi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

async function listAll() {
    try {
        console.log('Connecting to old database...');
        await mongoose.connect(MONGO_URI);
        console.log('Connected to old database.');

        const products = await Product.find({}).populate('category', 'name');
        console.log('\n--- ALL PRODUCTS IN OLD DATABASE ---');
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
