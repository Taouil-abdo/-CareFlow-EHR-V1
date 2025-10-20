import PatientMedicalFolder from '../models/PatientMedecalFolder.js';

// Get all patient medical folders
export const getAllPatientFolders = async (req, res) => {
  try {
    const folders = await PatientMedicalFolder.find()
      .populate('user', 'fullName email')
      .populate('allergies', 'name severity category')
      .populate('insurance', 'providerName policyNumber coverageType');
    res.json({ folders });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Get patient folder by ID
export const getPatientFolderById = async (req, res) => {
  try {
    const folder = await PatientMedicalFolder.findById(req.params.id)
      .populate('user', 'fullName email')
      .populate('allergies', 'name severity category')
      .populate('insurance', 'providerName policyNumber coverageType')
      .populate('notes.addedBy', 'fullName');
    
    if (!folder) {
      return res.status(404).json({ message: 'Dossier médical non trouvé' });
    }
    res.json({ folder });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Create new patient medical folder
export const createPatientFolder = async (req, res) => {
  try {
    const folder = new PatientMedicalFolder(req.body);
    await folder.save();
    res.status(201).json({ message: 'Dossier médical créé', folder });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Update patient folder
export const updatePatientFolder = async (req, res) => {
  try {
    const folder = await PatientMedicalFolder.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!folder) {
      return res.status(404).json({ message: 'Dossier médical non trouvé' });
    }
    
    res.json({ message: 'Dossier médical mis à jour', folder });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Add medical note
export const addMedicalNote = async (req, res) => {
  try {
    const { note } = req.body;
    const folder = await PatientMedicalFolder.findById(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ message: 'Dossier médical non trouvé' });
    }
    
    folder.notes.push({
      note,
      addedBy: req.userId
    });
    
    await folder.save();
    res.json({ message: 'Note ajoutée', folder });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Update vitals
export const updateVitals = async (req, res) => {
  try {
    const folder = await PatientMedicalFolder.findById(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ message: 'Dossier médical non trouvé' });
    }
    
    folder.vitals = { ...folder.vitals, ...req.body, lastUpdated: new Date() };
    await folder.save();
    
    res.json({ message: 'Signes vitaux mis à jour', vitals: folder.vitals });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Delete patient folder
export const deletePatientFolder = async (req, res) => {
  try {
    const folder = await PatientMedicalFolder.findByIdAndDelete(req.params.id);
    
    if (!folder) {
      return res.status(404).json({ message: 'Dossier médical non trouvé' });
    }
    
    res.json({ message: 'Dossier médical supprimé' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};