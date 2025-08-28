#!/usr/bin/env node

// Firestore CLI Management Tool for Robotics Academy
// Usage: node firestore-cli.js [command] [options]

const admin = require('firebase-admin');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccount.json'); // You'll need this file
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const classSessions = require('./class-sessions-data.js');

// CLI Interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

class FirestoreCLI {
  async createAllClasses() {
    console.log('🚀 Creating all class sessions...\n');
    
    let successCount = 0;
    let errorCount = 0;

    for (const session of classSessions) {
      try {
        // Add timestamps
        const sessionWithTimestamps = {
          ...session,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('class_sessions').add(sessionWithTimestamps);
        console.log(`✅ Created: ${session.title} (${session.dayOfWeek}) - ID: ${docRef.id}`);
        successCount++;
      } catch (error) {
        console.log(`❌ Failed: ${session.title} - Error: ${error.message}`);
        errorCount++;
      }
    }

    console.log(`\n📊 Summary: ${successCount} created, ${errorCount} failed`);
  }

  async listAllClasses() {
    console.log('📋 Fetching all class sessions...\n');

    try {
      const snapshot = await db.collection('class_sessions')
        .orderBy('dayOfWeek')
        .orderBy('timeStart')
        .get();

      if (snapshot.empty) {
        console.log('No class sessions found.');
        return;
      }

      console.log('ID'.padEnd(25) + 'Title'.padEnd(40) + 'Day'.padEnd(12) + 'Time'.padEnd(20) + 'Students');
      console.log('-'.repeat(110));

      snapshot.forEach(doc => {
        const data = doc.data();
        const students = `${data.currentEnrollments || 0}/${data.maxStudents}`;
        console.log(
          doc.id.padEnd(25) +
          data.title.padEnd(40) +
          data.dayOfWeek.padEnd(12) +
          data.timeSlot.padEnd(20) +
          students
        );
      });

    } catch (error) {
      console.log(`❌ Error fetching classes: ${error.message}`);
    }
  }

  async deleteAllClasses() {
    console.log('⚠️  WARNING: This will delete ALL class sessions!');
    const answer = await this.askQuestion('Are you sure? Type "DELETE ALL" to confirm: ');
    
    if (answer !== 'DELETE ALL') {
      console.log('Operation cancelled.');
      return;
    }

    try {
      const snapshot = await db.collection('class_sessions').get();
      const batch = db.batch();

      snapshot.forEach(doc => {
        batch.delete(doc.ref);
      });

      await batch.commit();
      console.log(`✅ Deleted ${snapshot.size} class sessions`);

    } catch (error) {
      console.log(`❌ Error deleting classes: ${error.message}`);
    }
  }

  async updateClassPricing() {
    const newPrice = await this.askQuestion('Enter new price in cents (20000 for $200): ');
    const priceNum = parseInt(newPrice);

    if (isNaN(priceNum) || priceNum < 1000) {
      console.log('❌ Invalid price. Must be at least 1000 cents ($10)');
      return;
    }

    try {
      const snapshot = await db.collection('class_sessions').get();
      const batch = db.batch();

      snapshot.forEach(doc => {
        batch.update(doc.ref, { 
          price: priceNum,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });

      await batch.commit();
      console.log(`✅ Updated pricing for ${snapshot.size} classes to $${priceNum/100}`);

    } catch (error) {
      console.log(`❌ Error updating prices: ${error.message}`);
    }
  }

  async viewEnrollments() {
    console.log('📊 Fetching enrollment statistics...\n');

    try {
      const enrollmentsSnapshot = await db.collection('classEnrollments').get();
      const sessionsSnapshot = await db.collection('class_sessions').get();

      // Group enrollments by session
      const enrollmentsBySession = {};
      enrollmentsSnapshot.forEach(doc => {
        const data = doc.data();
        if (!enrollmentsBySession[data.sessionId]) {
          enrollmentsBySession[data.sessionId] = [];
        }
        enrollmentsBySession[data.sessionId].push(data);
      });

      console.log('Session'.padEnd(40) + 'Enrolled'.padEnd(12) + 'Max'.padEnd(8) + 'Revenue');
      console.log('-'.repeat(80));

      let totalRevenue = 0;
      let totalEnrolled = 0;

      sessionsSnapshot.forEach(doc => {
        const sessionData = doc.data();
        const enrollments = enrollmentsBySession[doc.id] || [];
        const paidEnrollments = enrollments.filter(e => e.paymentStatus === 'paid');
        const revenue = paidEnrollments.length * (sessionData.price || 20000);
        
        totalRevenue += revenue;
        totalEnrolled += enrollments.length;

        console.log(
          sessionData.title.substring(0, 39).padEnd(40) +
          enrollments.length.toString().padEnd(12) +
          sessionData.maxStudents.toString().padEnd(8) +
          `$${(revenue/100).toFixed(0)}`
        );
      });

      console.log('-'.repeat(80));
      console.log(`Total Enrolled: ${totalEnrolled}`);
      console.log(`Total Revenue: $${(totalRevenue/100).toFixed(0)}`);

    } catch (error) {
      console.log(`❌ Error fetching enrollments: ${error.message}`);
    }
  }

  async createNextCycle() {
    const month = await this.askQuestion('Enter month for next cycle (11 for November): ');
    const monthNum = parseInt(month);

    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      console.log('❌ Invalid month');
      return;
    }

    // Generate next cycle dates
    const year = monthNum < 9 ? 2025 : 2024; // Assume 2025 for Sep-Dec
    const nextCycleSessions = this.generateNextCycle(monthNum, year);

    console.log(`\n🗓️  Generated ${nextCycleSessions.length} sessions for ${year}-${monthNum.toString().padStart(2, '0')}`);

    for (const session of nextCycleSessions) {
      try {
        const sessionWithTimestamps = {
          ...session,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };

        const docRef = await db.collection('class_sessions').add(sessionWithTimestamps);
        console.log(`✅ Created: ${session.title} - ${session.startDate}`);
      } catch (error) {
        console.log(`❌ Failed: ${session.title} - ${error.message}`);
      }
    }
  }

  generateNextCycle(month, year) {
    // Find first Monday of the month to calculate other days
    const firstDay = new Date(year, month - 1, 1);
    const firstMonday = new Date(firstDay);
    firstMonday.setDate(1 + (8 - firstDay.getDay()) % 7);

    const sessions = [];
    const dayOffsets = {
      'Wednesday': 2,
      'Thursday': 3, 
      'Friday': 4,
      'Saturday': 5,
      'Sunday': 6
    };

    // Base session templates
    const templates = [
      {
        classType: "foundations",
        title: `Micro:bit Robotics Foundations - ${new Date(year, month-1).toLocaleDateString('en-US', {month: 'long'})}`,
        dayOfWeek: "Wednesday",
        timeStart: "16:30", timeEnd: "18:30", timeSlot: "4:30 PM - 6:30 PM",
        maxStudents: 10, description: "Ages 7-9. Visual programming with Micro:bit."
      },
      {
        classType: "engineering", 
        title: `Arduino Engineering Workshop - ${new Date(year, month-1).toLocaleDateString('en-US', {month: 'long'})}`,
        dayOfWeek: "thursday",
        timeStart: "17:00", timeEnd: "19:00", timeSlot: "5:00 PM - 7:00 PM",
        maxStudents: 10, description: "Ages 10-12. Arduino engineering intensive."
      },
      {
        classType: "advanced",
        title: `ROS & Python Robotics Lab - ${new Date(year, month-1).toLocaleDateString('en-US', {month: 'long'})}`,
        dayOfWeek: "friday", 
        timeStart: "18:00", timeEnd: "20:30", timeSlot: "6:00 PM - 8:30 PM",
        maxStudents: 8, description: "Ages 13-17. Professional ROS development."
      }
    ];

    templates.forEach(template => {
      const startDate = new Date(firstMonday);
      startDate.setDate(firstMonday.getDate() + dayOffsets[template.dayOfWeek]);
      
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 21); // 4 weeks later

      sessions.push({
        ...template,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        price: 20000, // $200 in cents
        status: "open",
        currentEnrollments: 0
      });
    });

    return sessions;
  }

  askQuestion(question) {
    return new Promise(resolve => {
      rl.question(question, resolve);
    });
  }

  async showMenu() {
    console.log('\n🤖 Robotics Academy - Firestore Management CLI\n');
    console.log('1. Create all class sessions');
    console.log('2. List all class sessions');
    console.log('3. View enrollment statistics');
    console.log('4. Update all class pricing');
    console.log('5. Create next month cycle');
    console.log('6. Delete all class sessions');
    console.log('0. Exit\n');

    const choice = await this.askQuestion('Choose an option: ');

    switch (choice) {
      case '1':
        await this.createAllClasses();
        break;
      case '2':
        await this.listAllClasses();
        break;
      case '3':
        await this.viewEnrollments();
        break;
      case '4':
        await this.updateClassPricing();
        break;
      case '5':
        await this.createNextCycle();
        break;
      case '6':
        await this.deleteAllClasses();
        break;
      case '0':
        console.log('Goodbye!');
        rl.close();
        return;
      default:
        console.log('Invalid option');
    }

    await this.showMenu();
  }
}

// Run the CLI
if (require.main === module) {
  const cli = new FirestoreCLI();
  cli.showMenu().catch(console.error);
}

module.exports = FirestoreCLI;