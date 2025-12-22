import request from 'supertest';
import { expect } from 'chai';
import app from '../server/server.js'; // Assuming app is exported from server.js
import User from '../models/user.js';

describe('Auth API', () => {
    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    fullName: 'Test User',
                    email: 'test@example.com',
                    password: 'password123',
                    role: 'patient'
                });

            expect(res.status).to.equal(201);
            expect(res.body).to.have.property('token');
            expect(res.body.user).to.have.property('email', 'test@example.com');
        });

        it('should not register a user with existing email', async () => {
            await User.create({
                fullName: 'Existing User',
                email: 'existing@example.com',
                password: 'password123'
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    fullName: 'Test User',
                    email: 'existing@example.com',
                    password: 'password123'
                });

            expect(res.status).to.equal(400);
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await request(app)
                .post('/api/auth/register')
                .send({
                    fullName: 'Login User',
                    email: 'login@example.com',
                    password: 'password123'
                });
        });

        it('should login with valid credentials', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'password123'
                });

            expect(res.status).to.equal(200);
            expect(res.body).to.have.property('accessToken');
        });

        it('should not login with invalid password', async () => {
            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'login@example.com',
                    password: 'wrongpassword'
                });

            expect(res.status).to.equal(401);
        });
    });
});
