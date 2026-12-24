const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

// 1. Auth
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9\s]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  body('role')
    .optional()
    .isIn(['admin', 'manager', 'cashier'])
    .withMessage('Role must be admin, manager, or cashier'),
  handleValidationErrors,
];

const loginValidation = [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// 2. Category
const categoryCreateValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Category name must be between 2 and 50 characters')
    .matches(/^[A-Za-z0-9\s-]+$/)
    .withMessage('Category name can only contain letters, numbers, spaces, and hyphens'),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be at most 200 characters')
    .matches(/^[A-Za-z0-9\s,.\-]+$/)
    .withMessage('Description cannot contain special symbols'),
  handleValidationErrors,
];

const categoryUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category name must be between 2 and 50 characters')
    .matches(/^[A-Za-z0-9\s-]+$/)
    .withMessage('Category name can only contain letters, numbers, spaces, and hyphens'),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be at most 200 characters')
    .matches(/^[A-Za-z0-9\s,.\-]+$/)
    .withMessage('Description cannot contain special symbols'),
  handleValidationErrors,
];

// 3. Product
const productCreateValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9 ]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('sku')
    .trim()
    .toUpperCase()
    .notEmpty()
    .withMessage('SKU is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('SKU must be between 3 and 20 characters')
    .matches(/^[A-Z0-9-]+$/)
    .withMessage('SKU can only contain uppercase letters, numbers, and hyphens'),
  body('barcode')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[0-9]{6,20}$/)
    .withMessage('Barcode must be 6 to 20 digits only'),
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ gt: 0 })
    .withMessage('Price must be a number greater than 0'),
  body('costPrice')
    .notEmpty()
    .withMessage('Cost price is required')
    .isFloat({ gt: 0 })
    .withMessage('Cost price must be a number greater than 0'),
  body('stock')
    .notEmpty()
    .withMessage('Stock is required')
    .isInt({ min: 0 })
    .withMessage('Stock must be an integer >= 0'),
  body('minStock')
    .notEmpty()
    .withMessage('Min stock is required')
    .isInt({ min: 0 })
    .withMessage('Min stock must be an integer >= 0'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Category must be a valid ObjectId'),
  handleValidationErrors,
];

const productUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9 ]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('sku')
    .optional()
    .trim()
    .toUpperCase()
    .isLength({ min: 3, max: 20 })
    .withMessage('SKU must be between 3 and 20 characters')
    .matches(/^[A-Z0-9-]+$/)
    .withMessage('SKU can only contain uppercase letters, numbers, and hyphens'),
  body('barcode')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[0-9]{6,20}$/)
    .withMessage('Barcode must be 6 to 20 digits only'),
  body('price')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Price must be a number greater than 0'),
  body('costPrice')
    .optional()
    .isFloat({ gt: 0 })
    .withMessage('Cost price must be a number greater than 0'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be an integer >= 0'),
  body('minStock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Min stock must be an integer >= 0'),
  body('category')
    .optional()
    .isMongoId()
    .withMessage('Category must be a valid ObjectId'),
  handleValidationErrors,
];

const adjustStockValidation = [
  body('type')
    .isIn(['IN', 'OUT'])
    .withMessage('Type must be either IN or OUT'),
  body('quantity')
    .isInt({ gt: 0 })
    .withMessage('Quantity must be an integer greater than 0'),
  handleValidationErrors,
];

// 4. Supplier
const supplierCreateValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Supplier name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9\s]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('contactPerson')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Contact person must be at most 100 characters')
    .matches(/^[A-Za-z\s]+$/)
    .withMessage('Contact person can only contain letters and spaces'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address must be at most 200 characters')
    .matches(/^[A-Za-z0-9\s,.\-]+$/)
    .withMessage('Address contains invalid characters'),
  handleValidationErrors,
];

const supplierUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9\s]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('contactPerson')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Contact person must be at most 100 characters')
    .matches(/^[A-Za-z\s]+$/)
    .withMessage('Contact person can only contain letters and spaces'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address must be at most 200 characters')
    .matches(/^[A-Za-z0-9\s,.\-]+$/)
    .withMessage('Address contains invalid characters'),
  handleValidationErrors,
];

// 5. Customer
const customerCreateValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9\s]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address must be at most 200 characters'),
  body('loyaltyPoints')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Loyalty points must be an integer >= 0'),
  handleValidationErrors,
];

const customerUpdateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters')
    .matches(/^[A-Za-z0-9\s]+$/)
    .withMessage('Name can only contain letters, numbers, and spaces'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone must be exactly 10 digits'),
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('address')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 200 })
    .withMessage('Address must be at most 200 characters'),
  body('loyaltyPoints')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Loyalty points must be an integer >= 0'),
  handleValidationErrors,
];

// 6. Purchase
const purchaseCreateValidation = [
  body('supplier')
    .notEmpty()
    .withMessage('Supplier is required')
    .isMongoId()
    .withMessage('Supplier must be a valid ObjectId'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one purchase item is required'),
  body('items.*.product')
    .notEmpty()
    .withMessage('Product is required for each item')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ gt: 0 })
    .withMessage('Item quantity must be an integer greater than 0'),
  body('items.*.costPrice')
    .isFloat({ gt: 0 })
    .withMessage('Item cost price must be a number greater than 0'),
  body('totalAmount')
    .isFloat({ gt: 0 })
    .withMessage('Total amount must be greater than 0'),
  handleValidationErrors,
];

// 7. Sale
const saleCreateValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one sale item is required'),
  body('items.*.product')
    .notEmpty()
    .withMessage('Product is required for each item')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ gt: 0 })
    .withMessage('Item quantity must be an integer greater than 0'),
  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Item price must be >= 0'),
  body('discount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount must be >= 0'),
  body('tax')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Tax must be >= 0'),
  body('paymentMethod')
    .optional()
    .isIn(['Cash', 'Card'])
    .withMessage('Payment method must be Cash or Card'),
  body('customer')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid customer ID'),
  body('redeemPoints')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Redeem points must be an integer >= 0'),
  handleValidationErrors,
];

// 8. Settings
const settingsUpdateValidation = [
  body('taxRate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Tax rate must be between 0 and 100'),
  body('currency')
    .trim()
    .notEmpty()
    .withMessage('Currency is required')
    .isLength({ min: 2, max: 5 })
    .withMessage('Currency must be 2 to 5 characters'),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  categoryCreateValidation,
  categoryUpdateValidation,
  productCreateValidation,
  productUpdateValidation,
  adjustStockValidation,
  supplierCreateValidation,
  supplierUpdateValidation,
  customerCreateValidation,
  customerUpdateValidation,
  purchaseCreateValidation,
  saleCreateValidation,
  settingsUpdateValidation,
};
