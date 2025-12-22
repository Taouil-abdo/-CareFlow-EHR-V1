import request from 'supertest';
import { expect } from 'chai';
import app from '../server/server.js';
import User from '../models/user.js';
import Appointment from '../models/appointment.js';

describe('Appointment API', () => {
    let patientToken;
    let doctorId;

    beforeEach(async () => {
        // Register Patient
        const patientRes = await request(app)
            .post('/api/auth/register')
            .send({
                fullName: 'Patient User',
                email: 'patient@example.com',
                password: 'password123',
                role: 'patient'
            });
        patientToken = patientRes.body.token;

        // Register Doctor
        const doctor = await User.create({
            fullName: 'Doctor User',
            email: 'doctor@example.com',
            password: 'password123',
            role: 'doctor',
            isDisponible: true
        });
        doctorId = doctor._id;
    });

    describe('POST /api/patient/appointments', () => {
        it('should book an appointment', async () => {
            const res = await request(app)
                .post('/api/patient/appointments')
                .set('Authorization', `Bearer ${patientToken}`)
                .send({
                    doctorId: doctorId,
                    appointmentDate: '2023-12-25',
                    appointmentTime: '10:00'
                });

            expect(res.status).to.equal(201);
            expect(res.body.data.appointment).to.have.property('status', 'Scheduled');
        });

        it('should prevent conflict (409/400)', async () => {
            // Book first appointment
            await request(app)
                .post('/api/patient/appointments')
                .set('Authorization', `Bearer ${patientToken}`)
                .send({
                    doctorId: doctorId,
                    appointmentDate: '2023-12-25',
                    appointmentTime: '10:00'
                });

            // Try to book same slot
            const res = await request(app)
                .post('/api/patient/appointments')
                .set('Authorization', `Bearer ${patientToken}`)
                .send({
                    doctorId: doctorId,
                    appointmentDate: '2023-12-25',
                    appointmentTime: '10:00'
                });

            expect(res.status).to.be.oneOf([400, 409]);
        });
    });
});
