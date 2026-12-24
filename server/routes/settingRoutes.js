const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingController');
const { protect, allowRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getSettings);
router.put('/', protect, allowRoles('admin', 'manager'), updateSettings);

module.exports = router;
