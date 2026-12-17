const mongoose = require('mongoose');
const Student = require('../models/Student');

// Helper to safely escape user-supplied regex strings
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Add a new student
 * @route   POST /api/students
 * @access  Private (Admin only)
 */
const createStudent = async (req, res) => {
  try {
    const { name, email, age, marks, city, department } = req.body;

    if (
      !name ||
      !email ||
      age === undefined ||
      marks === undefined ||
      !city ||
      !department
    ) {
      return res.status(400).json({
        success: false,
        message: 'All fields (name, email, age, marks, city, department) are required.',
      });
    }

    const existingStudent = await Student.findOne({ email: email.toLowerCase().trim() });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'A student with this email already exists.',
      });
    }

    const student = await Student.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      age: Number(age),
      marks: Number(marks),
      city: city.trim(),
      department: department.trim(),
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Student added successfully.',
      data: student,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to add student.',
    });
  }
};

/**
 * @desc    Get students (Admin sees all with filters; Student sees only their own record)
 * @route   GET /api/students
 * @access  Private (Admin & Student)
 */
const getAllStudents = async (req, res) => {
  try {
    // Role-based scope: Students can only access their own record
    if (req.user.role === 'student') {
      const emailRegex = new RegExp(`^${escapeRegex(req.user.email.trim())}$`, 'i');
      const ownStudent = await Student.findOne({ email: emailRegex });

      return res.status(200).json({
        success: true,
        count: ownStudent ? 1 : 0,
        data: ownStudent ? [ownStudent] : [],
      });
    }

    const {
      search,
      city,
      department,
      marksGt,
      minMarks,
      minAge,
      maxAge,
      sortBy,
      order,
    } = req.query;

    const filter = {};

    // General search by name, email, city, or department
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { city: regex },
        { department: regex },
      ];
    }

    // Filter by city (case-insensitive)
    if (city && city.trim()) {
      filter.city = new RegExp(escapeRegex(city.trim()), 'i');
    }

    // Filter by department (case-insensitive)
    if (department && department.trim()) {
      filter.department = new RegExp(`^${escapeRegex(department.trim())}$`, 'i');
    }

    // Filter students whose marks are greater than a specified value
    const marksThreshold = marksGt !== undefined && marksGt !== '' ? marksGt : minMarks;
    if (marksThreshold !== undefined && marksThreshold !== '') {
      const parsedMarks = Number(marksThreshold);
      if (!Number.isNaN(parsedMarks)) {
        filter.marks = { $gt: parsedMarks };
      }
    }

    // Filter students within a given age range
    if ((minAge !== undefined && minAge !== '') || (maxAge !== undefined && maxAge !== '')) {
      filter.age = {};
      if (minAge !== undefined && minAge !== '' && !Number.isNaN(Number(minAge))) {
        filter.age.$gte = Number(minAge);
      }
      if (maxAge !== undefined && maxAge !== '' && !Number.isNaN(Number(maxAge))) {
        filter.age.$lte = Number(maxAge);
      }
      if (Object.keys(filter.age).length === 0) {
        delete filter.age;
      }
    }

    // Sort by marks (ascending or descending) or default newest first
    let sortOption = { createdAt: -1 };
    if (sortBy === 'marks' || order === 'asc' || order === 'desc') {
      const sortDirection = order === 'asc' ? 1 : -1;
      sortOption = { marks: sortDirection, name: 1 };
    }

    const students = await Student.find(filter).sort(sortOption);

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve students.',
    });
  }
};

/**
 * @desc    Get logged-in student's own record
 * @route   GET /api/students/me
 * @access  Private (Student)
 */
const getMyStudentRecord = async (req, res) => {
  try {
    const emailRegex = new RegExp(`^${escapeRegex(req.user.email.trim())}$`, 'i');
    const student = await Student.findOne({ email: emailRegex });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'No student record found for your account yet.',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve your student record.',
    });
  }
};

/**
 * @desc    Get single student by ID (Admin: any student, Student: own record only)
 * @route   GET /api/students/:id
 * @access  Private (Admin & Student)
 */
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Students may only view their own record
    if (
      req.user.role === 'student' &&
      student.email.toLowerCase() !== req.user.email.toLowerCase().trim()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own student record.',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve student details.',
    });
  }
};

/**
 * @desc    Update a student record
 * @route   PUT /api/students/:id
 * @access  Private (Admin only)
 */
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const allowedFields = ['name', 'email', 'age', 'marks', 'city', 'department'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        if (field === 'age' || field === 'marks') {
          updates[field] = Number(req.body[field]);
        } else if (field === 'email') {
          updates[field] = String(req.body[field]).toLowerCase().trim();
        } else {
          updates[field] = String(req.body[field]).trim();
        }
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Another student already uses this email address.',
      });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update student.',
    });
  }
};

/**
 * @desc    Delete a student record
 * @route   DELETE /api/students/:id
 * @access  Private (Admin only)
 */
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID format.',
      });
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: deletedStudent,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete student.',
    });
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getMyStudentRecord,
  getStudentById,
  updateStudent,
  deleteStudent,
};
