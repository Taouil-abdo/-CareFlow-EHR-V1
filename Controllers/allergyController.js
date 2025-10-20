import Allergy from '../models/allergy.js';

// Get all allergies
export const getAllAllergies = async (req, res) => {
  try {
    const allergies = await Allergy.find();
    res.json({ allergies });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Get allergy by ID
export const getAllergyById = async (req, res) => {
  try {
    const allergy = await Allergy.findById(req.params.id);
    if (!allergy) {
      return res.status(404).json({ message: 'Allergie non trouvée' });
    }
    res.json({ allergy });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Create new allergy
export const createAllergy = async (req, res) => {
  try {
    const { name, description, severity, category } = req.body;
    
    const allergy = new Allergy({
      name,
      description,
      severity,
      category
    });
    
    await allergy.save();
    res.status(201).json({ message: 'Allergie créée', allergy });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Update allergy
export const updateAllergy = async (req, res) => {
  try {
    const allergy = await Allergy.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!allergy) {
      return res.status(404).json({ message: 'Allergie non trouvée' });
    }
    
    res.json({ message: 'Allergie mise à jour', allergy });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

// Delete allergy
export const deleteAllergy = async (req, res) => {
  try {
    const allergy = await Allergy.findByIdAndDelete(req.params.id);
    
    if (!allergy) {
      return res.status(404).json({ message: 'Allergie non trouvée' });
    }
    
    res.json({ message: 'Allergie supprimée' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};