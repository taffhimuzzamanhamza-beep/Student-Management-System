const dns = require('dns');
const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the MONGO_URI from .env
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.error('Error: Please set a valid MongoDB Atlas MONGO_URI in server/.env');
    process.exit(1);
  }

  // On Windows + Node.js, dns.getServers() can default to 127.0.0.1 / ::1,
  // causing "querySrv ECONNREFUSED" on mongodb+srv:// Atlas URIs.
  if (mongoUri.startsWith('mongodb+srv://')) {
    const servers = dns.getServers();
    if (servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1')) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
  } catch (error) {
    // Retry once with public DNS if local router DNS refused the SRV lookup
    if (mongoUri.startsWith('mongodb+srv://') && error.message.includes('querySrv')) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
        return;
      } catch (retryError) {
        console.error(`MongoDB Connection Error: ${retryError.message}`);
        process.exit(1);
      }
    }

    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
