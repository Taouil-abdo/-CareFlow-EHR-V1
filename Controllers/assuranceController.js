import Assurance from '../models/assurance.js';

// Get all assurances
export const getAllAssurances = async (req, res) => {
  try {
    const assurances = await Assurance.find().populate('userId', 'fullName email');
    res.json({ assurances });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Get assurance by ID
export const getAssuranceById = async (req, res) => {
  try {
    const assurance = await Assurance.findById(req.params.id).populate('userId', 'fullName email');
    if (!assurance) {
      return res.status(404).json({ message: 'Assurance non trouvée' });
    }
    res.json({ assurance });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Create new assurance
export const createAssurance = async (req, res) => {
  try {
    const { providerName, policyNumber, coverageType, startDate, endDate, userId } = req.body;
    
    const assurance = new Assurance({
      providerName,
      policyNumber,
      coverageType,
      startDate,
      endDate,
      userId
    });
    
    await assurance.save();
    res.status(201).json({ message: 'Assurance créée', assurance });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Update assurance
export const updateAssurance = async (req, res) => {
  try {
    const assurance = await Assurance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!assurance) {
      return res.status(404).json({ message: 'Assurance non trouvée' });
    }
    
    res.json({ message: 'Assurance mise à jour', assurance });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Delete assurance
export const deleteAssurance = async (req, res) => {
  try {
    const assurance = await Assurance.findByIdAndDelete(req.params.id);
    
    if (!assurance) {
      return res.status(404).json({ message: 'Assurance non trouvée' });
    }
    
    res.json({ message: 'Assurance supprimée' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};