const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');

const connectDB = require('../config/db');

const seedData = async () => {
  await connectDB();

  console.log('🌱 Seeding database...');

  // Clear existing data
  await User.deleteMany();
  await Student.deleteMany();
  await Faculty.deleteMany();
  await Course.deleteMany();

  // Create admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@sms.com',
    password: 'Admin@123',
    role: 'admin',
  });

  // Create sample faculty users
  const facultyUsers = await User.insertMany([
    { name: 'Dr. Ravi Kumar', email: 'ravi@sms.com', password: 'Faculty@123', role: 'faculty' },
    { name: 'Dr. Priya Sharma', email: 'priya@sms.com', password: 'Faculty@123', role: 'faculty' },
  ]);

  // Create faculty records
  const faculties = await Faculty.insertMany([
    {
      facultyId: 'FAC0001',
      firstName: 'Ravi',
      lastName: 'Kumar',
      email: 'ravi@sms.com',
      phone: '9876543210',
      department: 'Computer Science',
      designation: 'Professor',
      qualification: 'Ph.D',
      experience: 10,
      user: facultyUsers[0]._id,
    },
    {
      facultyId: 'FAC0002',
      firstName: 'Priya',
      lastName: 'Sharma',
      email: 'priya@sms.com',
      phone: '9876543211',
      department: 'Electronics',
      designation: 'Associate Professor',
      qualification: 'M.Tech',
      experience: 7,
      user: facultyUsers[1]._id,
    },
  ]);

  // Create sample courses
  const courses = await Course.insertMany([
    { courseCode: 'CS101', courseName: 'Data Structures', credits: 4, department: 'Computer Science', semester: 3, faculty: faculties[0]._id },
    { courseCode: 'CS102', courseName: 'Algorithms', credits: 4, department: 'Computer Science', semester: 4, faculty: faculties[0]._id },
    { courseCode: 'EC101', courseName: 'Digital Electronics', credits: 3, department: 'Electronics', semester: 3, faculty: faculties[1]._id },
  ]);

  // Create sample students
  const students = await Student.insertMany([
    {
      studentId: 'STU0001',
      firstName: 'Anjali',
      lastName: 'Singh',
      email: 'anjali@student.com',
      phone: '9123456789',
      gender: 'Female',
      dateOfBirth: new Date('2003-05-15'),
      department: 'Computer Science',
      year: 2,
      address: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    },
    {
      studentId: 'STU0002',
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'rahul@student.com',
      phone: '9123456790',
      gender: 'Male',
      dateOfBirth: new Date('2002-08-22'),
      department: 'Electronics',
      year: 3,
      address: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    },
  ]);

  console.log('✅ Database seeded successfully!');
  console.log('Admin credentials: admin@sms.com / Admin@123');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
