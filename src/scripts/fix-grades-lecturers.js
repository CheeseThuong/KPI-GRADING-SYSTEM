// Script to check and fix grades without lecturer references
const mongoose = require('mongoose');
const Grade = require('../models/Grade');
const Lecturer = require('../models/Lecturer');

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kpi_tbd_project';

async function fixGradesLecturers() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ Connected to MongoDB!\n');

        // Get all grades
        console.log('📋 Checking all grades...');
        const grades = await Grade.find().populate('lecturer');
        
        console.log(`Total grades: ${grades.length}\n`);

        // Check for grades without lecturer
        let fixedCount = 0;
        const gradesWithoutLecturer = [];
        
        for (const grade of grades) {
            if (!grade.lecturer) {
                gradesWithoutLecturer.push(grade);
                console.log(`⚠️  Grade ${grade._id} has no lecturer reference`);
            }
        }

        if (gradesWithoutLecturer.length > 0) {
            console.log(`\n⚠️  Found ${gradesWithoutLecturer.length} grades without lecturer`);
            console.log('🗑️  Deleting invalid grades...');
            
            for (const grade of gradesWithoutLecturer) {
                await Grade.deleteOne({ _id: grade._id });
                fixedCount++;
                console.log(`   ✓ Deleted grade ${grade._id}`);
            }
            
            console.log(`\n✅ Deleted ${fixedCount} invalid grades`);
        } else {
            console.log('✅ All grades have valid lecturer references!');
        }

        // Summary
        console.log('\n========== SUMMARY ==========');
        console.log(`Total grades checked: ${grades.length}`);
        console.log(`Invalid grades deleted: ${fixedCount}`);
        console.log(`Valid grades remaining: ${grades.length - fixedCount}`);
        console.log('=============================\n');

        // Show some example grades
        const validGrades = await Grade.find().populate('lecturer').limit(5);
        console.log('📊 Sample grades:');
        validGrades.forEach((g, i) => {
            console.log(`   ${i + 1}. ${g.lecturer ? g.lecturer.name : 'N/A'} - Score: ${g.total_score}`);
        });

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('\n🔌 Disconnected from MongoDB');
    }
}

// Run the script
fixGradesLecturers();
