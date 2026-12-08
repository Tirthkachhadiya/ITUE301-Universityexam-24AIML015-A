import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Customer from './models/Customer.js';
import Hub from './models/Hub.js';

const SAMPLE_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Rajkot West Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seed() {
  await connectDB();

  const existingHubCount = await Hub.countDocuments();
  if (existingHubCount === 0) {
    await Hub.insertMany(SAMPLE_HUBS);
    console.log(`Seeded ${SAMPLE_HUBS.length} hubs into Hub collection.`);
  } else {
    console.log(`Hub collection already has ${existingHubCount} documents.`);
  }

  const agentEmail = 'agent@swiftparcel.in';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'Rohan Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
    console.log('Seeded delivery agent account: agent@swiftparcel.in / Agent@123');
  } else {
    console.log('Agent account already exists.');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
