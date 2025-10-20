import User from '../models/user.js';
import PatientMedicalFolder from '../models/PatientMedecalFolder.js';
import Appointment from '../models/apointment.js';

export const createAccount = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const user = new User({
      fullName,
      email,
      password,
      role: role || 'patient'
    });

    await user.save();

    res.status(201).json({
      message: `${role} account created successfully`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating account', error: error.message });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const currentUser = await User.findById(req.params.id);
    
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const newStatus = currentUser.status === 'active' ? 'suspended' : 'active';
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: newStatus },
      { new: true }
    ).select('-password -refreshToken');
    
    const action = newStatus === 'active' ? 'suspended' : 'active';

    res.json({
      message: `Account ${action} successfully`,
      previousStatus: currentUser.status,
      newStatus: newStatus,
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Error changing status', error: error.message });
  }
};

export const getUsersWithFilters = async (req, res) => {
  try {
    const { role, status, search } = req.query;
    
    let filters = {};
    if (role) filters.role = role;
    if (status) filters.status = status;
    if (search) {
      filters.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filters).select('-password -refreshToken');
    
    res.json({
      message: 'Users list',
      count: users.length,
      filters: { role, status, search },
      users
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// 4. Create and manage patient folders
export const createPatientFolder = async (req, res) => {
  try {
    const folder = new PatientMedicalFolder(req.body);
    await folder.save();
    
    res.status(201).json({
      message: 'Patient folder created successfully',
      folder
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating patient folder', error: error.message });
  }
};

export const getAllPatientFolders = async (req, res) => {
  try {
    const folders = await PatientMedicalFolder.find()
      .populate('user', 'fullName email')
      .populate('allergies', 'name severity')
      .populate('insurance', 'providerName policyNumber');
    
    res.json({
      message: 'Patient folders list',
      count: folders.length,
      folders
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching patient folders', error: error.message });
  }
};

// 5. View all clinic appointments
export const getAllAppointments = async (req, res) => {
  try {
    const { status, date } = req.query;
    
    let filters = {};
    if (status) filters.status = status;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      filters.appointmentDate = { $gte: startDate, $lt: endDate };
    }

    const appointments = await Appointment.find(filters)
      .populate('patientId', 'fullName email')
      .populate('doctorId', 'fullName email')
      .sort({ appointmentDate: 1, appointmentTime: 1 });
    
    res.json({
      message: 'Clinic appointments list',
      count: appointments.length,
      filters: { status, date },
      appointments
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
};