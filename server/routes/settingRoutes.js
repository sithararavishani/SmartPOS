const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingController');
const { protect, allowRoles } = require('../middleware/authMiddleware');
const { settingsUpdateValidation } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', protect, getSettings);
router.put('/', protect, allowRoles('admin', 'manager'), settingsUpdateValidation, updateSettings);

module.exports = router;
