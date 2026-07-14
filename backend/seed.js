// Run with: node seed.js
// Creates one Employee and one Admin so you can test role-based login immediately.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await User.deleteMany({ email: { $in: ['employee@deskflow.com', 'admin@deskflow.com'] } });

  const passwordHash = await bcrypt.hash('password123', 10);

  await User.create([
    {
      name: 'Alex Employee',
      email: 'employee@deskflow.com',
      password: passwordHash,
      role: 'Employee',
    },
    {
      name: 'Sam Admin',
      email: 'admin@deskflow.com',
      password: passwordHash,
      role: 'Admin',
    },
  ]);

  console.log('Seeded users:');
  console.log('  employee@deskflow.com / password123 (Employee)');
  console.log('  admin@deskflow.com / password123 (Admin)');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
