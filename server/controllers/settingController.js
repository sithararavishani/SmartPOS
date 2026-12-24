const Setting = require('../models/Setting');
const logAudit = require('../utils/logAudit');

const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateSettings = async (req, res) => {
  try {
    const { storeName, currency, currencySymbol, taxRate } = req.body;
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({ storeName, currency, currencySymbol, taxRate });
    } else {
      if (storeName !== undefined) settings.storeName = storeName;
      if (currency !== undefined) settings.currency = currency;
      if (currencySymbol !== undefined) settings.currencySymbol = currencySymbol;
      if (taxRate !== undefined) settings.taxRate = Number(taxRate);
      await settings.save();
    }

    await logAudit(req, 'UPDATE', 'Setting', settings._id, 'Updated store settings');
    res.json(settings);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { getSettings, updateSettings };
