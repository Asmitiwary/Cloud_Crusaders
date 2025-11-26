const multer = require('multer');
const path = require('path');

// Storage configuration for certificates
const certificateStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/certificates/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'cert-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Storage configuration for plan PDFs
const planStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/plans/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'plan-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for certificates (images and PDFs)
const certificateFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only images (JPEG, JPG, PNG) and PDF files are allowed for certificates'));
    }
};

// File filter for plans (PDFs only)
const planFilter = (req, file, cb) => {
    const allowedTypes = /pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype === 'application/pdf';

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed for diet plans'));
    }
};

// Upload middleware for certificates
exports.uploadCertificate = multer({
    storage: certificateStorage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB default
    },
    fileFilter: certificateFilter
}).array('certificates', 5); // Max 5 certificates

// Upload middleware for plan PDFs
exports.uploadPlan = multer({
    storage: planStorage,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 // 5MB default
    },
    fileFilter: planFilter
}).single('plan');
