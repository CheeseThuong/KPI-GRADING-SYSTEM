// Quick check script - verify lecturer count in database
require('dotenv').config();
const mongoose = require('mongoose');
const Lecturer = require('./src/models/Lecturer');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kpi_tbd_project';

async function checkLecturers() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected!\n');

        const count = await Lecturer.countDocuments();
        console.log(`📊 Total Lecturers in database: ${count}`);

        if (count > 0) {
            console.log('\n📋 Sample lecturers:');
            const samples = await Lecturer.find().limit(5);
            samples.forEach((lec, i) => {
                console.log(`   ${i + 1}. ${lec.name} - ${lec.department} (${lec.position})`);
            });
        } else {
            console.log('\n⚠️  No lecturers found in database!');
            console.log('💡 Run: node src/scripts/seed.js');
        }

        await mongoose.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

checkLecturers();
