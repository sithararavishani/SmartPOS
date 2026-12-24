const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');

dotenv.config({ path: path.join(__dirname, '../.env') });

const models = {
  User: require('../models/User'),
  Category: require('../models/Category'),
  Product: require('../models/Product'),
  Supplier: require('../models/Supplier'),
  Purchase: require('../models/Purchase'),
  StockLog: require('../models/StockLog'),
  Customer: require('../models/Customer'),
  Sale: require('../models/Sale'),
  AuditLog: require('../models/AuditLog'),
  Setting: require('../models/Setting'),
};

const runBackup = async () => {
  await connectDB();

  const backupDir = path.join(__dirname, '../backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const data = {};
  for (const [name, Model] of Object.entries(models)) {
    data[name] = await Model.find().lean();
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(backupDir, `smartpos-backup-${timestamp}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

  console.log(`Backup saved to ${filePath}`);
  await mongoose.disconnect();
};

runBackup().catch((err) => {
  console.error('Backup failed:', err.message);
  process.exit(1);
});
