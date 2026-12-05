const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const config = require('../config');
const User = require('../models/User');

(async () => {
  await mongoose.connect(config.mongoUri);
  const email = config.adminEmail.toLowerCase();
  let user = await User.findOne({ email });
  const passwordHash = await bcrypt.hash(config.adminPassword, await bcrypt.genSalt(10));
  if (user) {
    user.role = 'admin';
    user.passwordHash = passwordHash;
    await user.save();
    console.log(`Updated existing user ${email} to admin.`);
  } else {
    await User.create({ name: 'Admin', email, passwordHash, role: 'admin' });
    console.log(`Created admin ${email}.`);
  }
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
