const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { Seeker, Admin, Job, Application } = require('./models');
const { generateToken, requireAuth } = require('./auth');

// Ensure 'uploads' directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure Multer Storage & Limits
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname).toLowerCase());
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/jpg',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, PDF, and DOCX are allowed.'), false);
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

// ===================================================
// USER (SEEKER) FLOW
// ===================================================

// 1. Seeker Sign Up
router.post('/seeker/register', async (req, res) => {
  try {
    const { name, mobile, email, password, aadharNumber, panNumber } = req.body;

    if (!name || !mobile || !email || !password || !aadharNumber) {
      return res.status(400).json({ error: 'Name, Mobile, Email, Password, and Aadhaar are mandatory.' });
    }

    const seeker = new Seeker({
      name,
      mobile,
      isMobileVerified: true,
      email,
      password,
      isEmailVerified: true,
      aadharNumber,
      panNumber: panNumber?.trim() ? panNumber.trim().toUpperCase() : null,
    });

    await seeker.save();
    const token = generateToken({ id: seeker._id.toString(), role: 'seeker' });

    res.status(201).json({
      message: 'Account created successfully',
      token,
      seekerId: seeker._id,
      name: seeker.name,
      isProfileComplete: seeker.isProfileComplete,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'User with this Email, Mobile, or Aadhaar already exists.' });
    }
    res.status(400).json({ error: error.message });
  }
});

// 1b. Seeker Sign In
router.post('/seeker/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const seeker = await Seeker.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!seeker) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, seeker.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken({ id: seeker._id.toString(), role: 'seeker' });

    res.json({
      message: 'Login successful',
      token,
      seekerId: seeker._id,
      name: seeker.name,
      isProfileComplete: seeker.isProfileComplete,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Upload Selfie (Protected)
router.post('/seeker/upload-selfie', requireAuth('seeker'), upload.single('selfie'), async (req, res) => {
  try {
    const seekerId = req.user.id;
    const selfieUrl = req.file ? `/uploads/${req.file.filename}` : req.body?.selfieUrl;

    if (!selfieUrl) {
      return res.status(400).json({ error: 'No image provided.' });
    }

    const seeker = await Seeker.findByIdAndUpdate(
      seekerId,
      { selfieUrl },
      { returnDocument: 'after' }
    );

    if (!seeker) {
      return res.status(404).json({ error: 'Seeker not found' });
    }

    res.json({ message: 'Selfie uploaded successfully!', seeker });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 3. Complete Profile Details + Resume Upload (Protected)
const handleProfileUpdate = async (req, res) => {
  try {
    const seekerId = req.user.id;
    let { education, address, experience } = req.body;

    if (typeof education === 'string') {
      try { education = JSON.parse(education); } catch (e) {}
    }
    if (typeof address === 'string') {
      try { address = JSON.parse(address); } catch (e) {}
    }
    if (typeof experience === 'string') {
      try { experience = JSON.parse(experience); } catch (e) {}
    }

    const existing = await Seeker.findById(seekerId);
    if (!existing) {
      return res.status(404).json({ error: 'Seeker not found' });
    }

    const resumeUrl = req.file ? `/uploads/${req.file.filename}` : existing.resumeUrl;
    const finalEducation = education || existing.education;
    const finalAddress = address || existing.address;
    const finalExperience = experience || existing.experience;

    const isComplete = Boolean(
      finalEducation?.length > 0 &&
      finalAddress && (finalAddress.city || finalAddress.street) &&
      resumeUrl
    );

    const updatedSeeker = await Seeker.findByIdAndUpdate(
      seekerId,
      {
        education: finalEducation,
        address: finalAddress,
        experience: finalExperience,
        resumeUrl,
        isProfileComplete: isComplete,
      },
      { returnDocument: 'after' }
    );

    res.json({ message: 'Profile updated successfully', profile: updatedSeeker });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

router.post('/seeker/profile/:id', requireAuth('seeker'), upload.single('resume'), handleProfileUpdate);
router.put('/seeker/profile/:id', requireAuth('seeker'), upload.single('resume'), handleProfileUpdate);

// 4. Public Job Listings
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'open' }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. Apply for a Job (Protected)
router.post('/jobs/apply', requireAuth('seeker'), async (req, res) => {
  try {
    const seekerId = req.user.id;
    const { jobId } = req.body;

    const seeker = await Seeker.findById(seekerId);
    if (!seeker) {
      return res.status(404).json({ error: 'Seeker not found' });
    }

    if (!seeker.isProfileComplete) {
      return res.status(403).json({
        error: 'Incomplete profile. Please complete your education, address, and resume upload before applying.',
      });
    }

    const application = new Application({ jobId, seekerId });
    await application.save();
    res.status(201).json({ message: 'Application submitted successfully', application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'You have already applied for this job.' });
    }
    res.status(400).json({ error: error.message });
  }
});

// 6. User Application Tracker (Protected)
router.get('/seeker/:seekerId/applications', requireAuth('seeker'), async (req, res) => {
  try {
    const applications = await Application.find({ seekerId: req.user.id })
      .populate('jobId', 'title companyName location salaryRange status')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===================================================
// ADMIN FLOW
// ===================================================

router.post('/admin/seed', async (req, res) => {
  try {
    const { username, password, companyName } = req.body;
    const admin = new Admin({ username, password, companyName });
    await admin.save();

    const token = generateToken({ id: admin._id.toString(), role: 'admin' });

    res.status(201).json({
      message: 'Admin account created',
      token,
      admin: {
        _id: admin._id,
        username: admin.username,
        companyName: admin.companyName,
        role: admin.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ error: 'Username already exists.' });
    res.status(400).json({ error: error.message });
  }
});

router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const admin = await Admin.findOne({ username }).select('+password');
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const token = generateToken({ id: admin._id.toString(), role: 'admin' });

    res.json({
      message: 'Admin login successful',
      token,
      adminId: admin._id,
      companyName: admin.companyName,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/jobs', requireAuth('admin'), async (req, res) => {
  try {
    const adminId = req.user.id;
    const { companyName, title, description, skillsRequired, location, salaryRange } = req.body;
    const job = new Job({ adminId, companyName, title, description, skillsRequired, location, salaryRange });
    await job.save();
    res.status(201).json({ message: 'Job created successfully', job });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/admin/:adminId/jobs-overview', requireAuth('admin'), async (req, res) => {
  try {
    const jobs = await Job.find({ adminId: req.user.id }).sort({ createdAt: -1 });

    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const count = await Application.countDocuments({ jobId: job._id });
        return { ...job.toObject(), totalApplicants: count };
      })
    );
    res.json(jobsWithCounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/admin/jobs/:jobId/candidates', requireAuth('admin'), async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, adminId: req.user.id });
    if (!job) {
      return res.status(404).json({ error: 'Job not found or access denied.' });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('seekerId', 'name mobile email panNumber selfieUrl resumeUrl education address experience')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/admin/applications/:applicationId/status', requireAuth('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.applicationId,
      { status },
      { returnDocument: 'after' }
    );

    if (!application) return res.status(404).json({ error: 'Application not found' });

    res.json({ message: `Candidate status changed to ${status}`, application });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;