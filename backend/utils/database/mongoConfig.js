// Architect: SP
const mongoose = require('mongoose');
const chalk = require('chalk');
const dns = require('dns');

// Overrides the DNS servers to resolve MongoDB SRV records correctly on some Windows environments
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();

// Get MongoDB URI from environment variables
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error(chalk.red('\n❌ Error: MongoDB Configuration Failed'));
    console.error(chalk.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
    console.error(chalk.red('✗ Missing MongoDB URI in .env file'));
    console.error(chalk.yellow('\nPlease check the following:'));
    console.error(chalk.dim('- MONGO_URI environment variable'));
    console.error(chalk.dim('- Format should be: mongodb://[username:password@]host[:port]/database\n'));
    throw new Error('MongoDB URI is missing in environment variables');
}

// MongoDB connection options
const options = {};

// Connect to MongoDB
async function connectDB() {
    try {
        console.log(chalk.cyan('\n🔄 Initializing MongoDB Connection...'));
        
        const conn = await mongoose.connect(MONGO_URI, options);
        
        // Get database name and hide sensitive parts of the connection string
        const dbName = conn.connection.name;
        const maskedURI = MONGO_URI.replace(
            /mongodb(\+srv)?:\/\/(.[^@]+@)?/,
            'mongodb$1://******@'
        );

        // ASCII art for success message
        const successArt = `
    🌟 ${chalk.green('✓')} MongoDB Connected Successfully ${chalk.green('✓')} 🌟
    ===============================================
    ${chalk.cyan('📦 Database:')} ${chalk.yellow(dbName)}
    ${chalk.cyan('🔐 URI:')} ${chalk.dim(maskedURI)}
    ${chalk.cyan('📡 Status:')} ${chalk.green('Connected ✓')}
    ${chalk.cyan('🚀 Version:')} ${chalk.green(mongoose.version)}
    ===============================================
        `;
        
        console.log(successArt);
        console.log(chalk.green('✨ Database connection established successfully!'));
        
        // Ensure default accounts exist with correct passwords
        await ensureDefaultAccounts();

        console.log(chalk.yellow('💡 Ready to handle database operations\n'));

    } catch (error) {
        console.error(chalk.red('\n❌ Error: MongoDB Connection Failed'));
        console.error(chalk.red('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━'));
        console.error(chalk.red(`✗ ${error.message}`));
        console.error(chalk.yellow('\nTroubleshooting steps:'));
        console.error(chalk.dim('1. Check your internet connection'));
        console.error(chalk.dim('2. Verify your MongoDB URI'));
        console.error(chalk.dim('3. Ensure MongoDB server is running'));
        console.error(chalk.dim('4. Check database access permissions\n'));
        throw error;
    }
}

// Ensure default superadmin and admin accounts exist and have correct passwords
async function ensureDefaultAccounts() {
    try {
        console.log(chalk.cyan('🔄 Checking default admin and superadmin accounts...'));
        const SuperAdmin = require('../../models/superadmin');
        const Admin = require('../../models/admin');

        // 1. Ensure Superadmin paul786 exists and is active/verified
        let sa = await SuperAdmin.findOne({ username: 'paul786' });
        if (!sa) {
            console.log(chalk.yellow('ℹ️ Default superadmin paul786 not found. Creating...'));
            sa = new SuperAdmin({ username: 'paul786', password: 'paul9801', isActive: true });
            await sa.save();
            console.log(chalk.green('✓ Default superadmin paul786 created successfully.'));
        } else {
            const matches = await sa.matchPassword('paul9801');
            if (!matches || !sa.isActive) {
                console.log(chalk.yellow('ℹ️ Resetting superadmin paul786 credentials to default and active...'));
                sa.password = 'paul9801';
                sa.isActive = true;
                await sa.save();
                console.log(chalk.green('✓ Superadmin paul786 credentials updated.'));
            }
        }

        // 2. Ensure default Store Admins exist and are active
        const defaultAdmins = [
            {
                name: 'Varnam Admin',
                email: 'varnam@test.com',
                phoneNumber: '9876543210',
                username: 'admin@varnam',
                password: 'varnam123',
                storeName: 'varnam',
                aadharNumber: '123456789012',
                isActive: true
            },
            {
                name: 'Siragugal Admin',
                email: 'siragugal@test.com',
                phoneNumber: '9876543211',
                username: 'admin@siragugal',
                password: 'siragugal123',
                storeName: 'siragugal',
                aadharNumber: '123456789013',
                isActive: true
            },
            {
                name: 'Vaagai Admin',
                email: 'vaagai@test.com',
                phoneNumber: '9876543212',
                username: 'vasan@vaagai',
                password: 'sad123',
                storeName: 'vaagai',
                aadharNumber: '123456789014',
                isActive: true
            }
        ];

        for (const adminData of defaultAdmins) {
            let admin = await Admin.findOne({ username: adminData.username });
            if (!admin) {
                console.log(chalk.yellow(`ℹ️ Default admin ${adminData.username} not found. Creating...`));
                admin = new Admin(adminData);
                await admin.save();
                console.log(chalk.green(`✓ Default admin ${adminData.username} created successfully.`));
            } else {
                const matches = await admin.matchPassword(adminData.password);
                if (!matches || !admin.isActive) {
                    console.log(chalk.yellow(`ℹ️ Resetting admin ${adminData.username} credentials to default and active...`));
                    admin.password = adminData.password;
                    admin.isActive = true;
                    await admin.save();
                    console.log(chalk.green(`✓ Admin ${adminData.username} credentials updated.`));
                }
            }
        }
        console.log(chalk.green('✓ All default admin and superadmin accounts checked and verified.'));
    } catch (err) {
        console.error(chalk.red('❌ Error during default accounts check/update:'), err);
    }
}

// Handle connection events
mongoose.connection.on('disconnected', () => {
    console.log(chalk.yellow('\n🔌 MongoDB Disconnected'));
});

mongoose.connection.on('reconnected', () => {
    console.log(chalk.green('\n🔄 MongoDB Reconnected'));
});

module.exports = connectDB;
