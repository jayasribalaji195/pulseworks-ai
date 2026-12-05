const mongoose = require('mongoose');
const { mongoUri } = require('./index');

module.exports = async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoUri}`);
};
