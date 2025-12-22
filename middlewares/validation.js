import Joi from 'joi';

// User registration schema
export const validateUser = Joi.object({
    fullName: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('patient', 'doctor', 'admin', 'nurse', 'pharmacist', 'lab_manager').default('patient'),
    status: Joi.string().valid('active', 'suspended').default('active')
});

// Login schema
export const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
});

// Consultation schema
export const validateConsultation = Joi.object({
    appointmentId: Joi.string().required(),
    patientId: Joi.string().required(),
    chiefComplaint: Joi.string().required(),
    vitalSigns: Joi.object({
        bloodPressure: Joi.object({
            systolic: Joi.number().min(0).max(300),
            diastolic: Joi.number().min(0).max(200)
        }),
        heartRate: Joi.number().min(0).max(300),
        temperature: Joi.number().min(30).max(45),
        weight: Joi.number().min(0).max(500),
        height: Joi.number().min(0).max(300),
        respiratoryRate: Joi.number().min(0).max(100),
        oxygenSaturation: Joi.number().min(0).max(100)
    }),
    physicalExamination: Joi.string().allow(''),
    diagnosis: Joi.array().items(Joi.object({
        code: Joi.string().allow(''),
        description: Joi.string().required(),
        severity: Joi.string().valid('mild', 'moderate', 'severe'),
        isPrimary: Joi.boolean()
    })),
    procedures: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        code: Joi.string().allow(''),
        description: Joi.string().allow('')
    })),
    treatmentPlan: Joi.string().allow(''),
    followUp: Joi.object({
        required: Joi.boolean(),
        date: Joi.date(),
        instructions: Joi.string().allow('')
    }),
    type: Joi.string().valid('Consultation', 'Follow-up', 'Emergency', 'Routine').required(),
    notes: Joi.string().allow(''),
    location: Joi.string()
});

// Prescription schema
export const validatePrescription = Joi.object({
    patientId: Joi.string().required(),
    consultationId: Joi.string(),
    medications: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        dosage: Joi.string().required(),
        routeOfAdministration: Joi.string().valid('oral', 'IV', 'IM', 'SC', 'topical', 'inhalation', 'rectal', 'sublingual', 'other'),
        frequency: Joi.string().required(),
        duration: Joi.string().required(),
        renewals: Joi.number().min(0),
        instructions: Joi.string().allow('')
    })).required(),
    notes: Joi.string().allow(''),
    totalPrice: Joi.number().min(0),
    pharmacyId: Joi.string()
});

// Pharmacy schema
export const validatePharmacy = Joi.object({
    name: Joi.string().required(),
    address: Joi.string().required(),
    phoneNumber: Joi.string().required(),
    email: Joi.string().email(),
    licenseNumber: Joi.string(),
    pharmacistId: Joi.string(),
    operatingHours: Joi.object({
        monday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        tuesday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        wednesday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        thursday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        friday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        saturday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() }),
        sunday: Joi.object({ open: Joi.string(), close: Joi.string(), isClosed: Joi.boolean() })
    }),
    status: Joi.string().valid('active', 'inactive', 'suspended'),
    location: Joi.object({
        type: Joi.string().valid('Point'),
        coordinates: Joi.array().items(Joi.number()).length(2)
    }),
    description: Joi.string().allow(''),
    services: Joi.array().items(Joi.string())
});

// Lab order schema
export const labOrderSchema = Joi.object({
    patientId: Joi.string().required(),
    consultationId: Joi.string(),
    laboratoryId: Joi.string(),
    tests: Joi.array().items(Joi.object({
        name: Joi.string().required(),
        code: Joi.string().allow(''),
        category: Joi.string().valid('hematology', 'biochemistry', 'microbiology', 'immunology', 'pathology', 'radiology', 'other'),
        urgency: Joi.string().valid('routine', 'urgent', 'stat')
    })).required(),
    priority: Joi.string().valid('routine', 'urgent', 'stat'),
    clinicalNotes: Joi.string().allow(''),
    specialInstructions: Joi.string().allow(''),
    fastingRequired: Joi.boolean()
});

// Lab result schema
export const labResultSchema = Joi.object({
    labOrderId: Joi.string().required(),
    results: Joi.array().items(Joi.object({
        testName: Joi.string().required(),
        testCode: Joi.string().allow(''),
        value: Joi.string().required(),
        unit: Joi.string().allow(''),
        referenceRange: Joi.string().allow(''),
        flag: Joi.string().valid('normal', 'low', 'high', 'critical', 'abnormal'),
        notes: Joi.string().allow('')
    })).required(),
    labTechnician: Joi.string().allow(''),
    pathologist: Joi.string().allow(''),
    comments: Joi.string().allow(''),
    interpretation: Joi.string().allow('')
});

// Document schema
export const documentSchema = Joi.object({
    patientId: Joi.string().required(),
    category: Joi.string().valid('imaging', 'report', 'prescription', 'lab_result', 'consent', 'insurance', 'other').required(),
    description: Joi.string().allow(''),
    tags: Joi.alternatives().try(
        Joi.array().items(Joi.string()),
        Joi.string()
    ),
    consultationId: Joi.string().allow(''),
    labOrderId: Joi.string().allow(''),
    prescriptionId: Joi.string().allow('')
});

// Patient folder schema
export const validatePatientFolder = Joi.object({
    patientId: Joi.string().required(),
    name: Joi.string().required(),
    description: Joi.string().allow(''),
    tags: Joi.alternatives().try(
        Joi.array().items(Joi.string()),
        Joi.string()
    ),
    consultationId: Joi.string().allow(''),
    labOrderId: Joi.string().allow(''),
    prescriptionId: Joi.string().allow('')
});

export const validateAppointment = Joi.object({
    patientId: Joi.string().required(),
    doctorId: Joi.string().required(),
    date: Joi.date().required(),
    time: Joi.string().required(),
    status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'completed').default('pending'),
    type: Joi.string().valid('consultation', 'follow-up', 'emergency', 'routine').default('consultation'),
    location: Joi.string().allow(''),
    notes: Joi.string().allow(''),
    consultationId: Joi.string().allow(''),
    labOrderId: Joi.string().allow(''),
    prescriptionId: Joi.string().allow('')
});

// Validation middleware
export const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });

        if (error) {
            const errors = error.details.map(detail => ({
                field: detail.path.join('.'),
                message: detail.message
            }));

            return res.status(400).json({
                status: 'error',
                message: 'Validation error',
                errors
            });
        }

        next();
    };
};
