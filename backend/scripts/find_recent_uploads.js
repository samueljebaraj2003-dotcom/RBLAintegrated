const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, '..', 'uploads', 'products');

function findRecent() {
    try {
        if (!fs.existsSync(uploadDir)) {
            console.log('Upload directory does not exist:', uploadDir);
            return;
        }

        const files = fs.readdirSync(uploadDir);
        console.log(`Found ${files.length} files in uploads/products.`);

        const fileDetails = files.map(file => {
            const filePath = path.join(uploadDir, file);
            const stats = fs.statSync(filePath);
            return {
                name: file,
                size: stats.size,
                mtime: stats.mtime,
                birthtime: stats.birthtime
            };
        });

        // Sort by mtime descending (newest first)
        fileDetails.sort((a, b) => b.mtime - a.mtime);

        console.log('\n--- NEWEST FILES IN UPLOADS/PRODUCTS ---');
        fileDetails.slice(0, 20).forEach((f, idx) => {
            console.log(`${idx + 1}. ${f.name} | Size: ${f.size} bytes | Modified: ${f.mtime.toLocaleString()}`);
        });

    } catch (err) {
        console.error(err);
    }
}

findRecent();
