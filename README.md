# 🏥 Medical Appointment Management API

## 📌 Overview

As a **Backend Developer**, the goal of this project is to build a **RESTful API** that allows users to:

- Manage users and their roles  
- Create and manage patient records  
- Schedule and manage medical appointments with **automatic conflict prevention**  
- Receive **email notifications** for reminders and updates  

---

## ⚙️ Main Features

### 1. 👤 User Management
- Secure registration and login (JWT access + refresh tokens)  
- Role management (Admin, Doctor, Nurse, Secretary, Patient)  
- Customizable user profiles  
- Account suspension/reactivation (admin only)  
- Password reset via email  

### 2. 🧾 Patient Management
- Create, update, and view patient records  
- Record allergies and medical history  
- Manage contact and insurance information  
- Store patient consent and preferences  
- Search and filter patients  

### 3. 📅 Appointment Management
- Create appointments with assigned practitioners  
- Automatic availability and conflict checking (HTTP 409)  
- Appointment status tracking: `scheduled`, `completed`, `cancelled`  
- Modify or cancel existing appointments  
- Fetch available slots by doctor and date  
- Automatic reminder notifications via email  

---

## 🧠 Technical Specifications

| Component | Description |
|------------|-------------|
| **Framework** | Node.js + Express.js |
| **Database** | MongoDB (using Mongoose ODM) |
| **Authentication** | JWT (access & refresh tokens), bcrypt password hashing |
| **Validation** | Joi or Express-Validator |
| **Error Handling** | Centralized middleware with proper HTTP codes |
| **Logging** | Winston + Morgan |
| **Queues** | Redis for email notifications |
| **Testing** | Mocha / Chai / Supertest |

All routes follow **RESTful principles** (`GET`, `POST`, `PUT`, `DELETE`).

---

## 👥 User Stories

### As an **Unauthenticated User**
- Register with a secure email and password  
- Log in with credentials  
- Reset password via email  

### As an **Administrator**
- Create user accounts (doctors, nurses, patients, etc.)  
- Suspend or reactivate accounts  
- View and filter all users  
- Manage patient records  
- View all clinic appointments  

### As a **Doctor**
- View detailed patient profiles  
- Create appointments for patients  
- Check availability for self and colleagues  
- Modify or cancel appointments  
- Mark appointments as completed  
- Receive appointment reminder notifications  

### As a **Nurse**
- Create and manage appointments  
- View patient details  
- Check practitioner availability  

### As a **Patient**
- Update personal information (contact, allergies)  
- Check doctor availability  
- Book, modify, or cancel appointments  
- View past and upcoming appointments  
- Receive email reminders 24 hours before appointments  

### As a **Secretary**
- Schedule appointments for patients  
- Automatically detect scheduling conflicts  
- View full clinic agenda  
- Manage cancellations  

---

## 🧪 Testing

### Unit Tests (Mocha/Chai)
- Business services (appointment validation, availability checks)  
- Validators (Joi schemas)  
- Utility helpers (date and email formatters)  

### Integration Tests (Supertest + mongodb-memory-server)
- **Auth:** register, login, refresh, logout, password reset  
- **Users:** full CRUD + suspension  
- **Patients:** CRUD + search and filtering  
- **Appointments:** CRUD + conflict prevention + availability endpoints  

---

## 🧭 Project Organization

- **Type:** Individual Project  
- **Duration:** 9 days (October 6 – October 17, 2025)  
- **Methodology:** Self-managed tasks & planning  

---

## 📊 Evaluation Criteria

| Criterion | Description |
|------------|-------------|
| **Project Structure** | Modular (MVC / Clean Architecture) |
| **Naming** | camelCase for variables, PascalCase for classes |
| **Code Quality** | Clean, DRY, SRP-compliant |
| **Validation** | Strict input validation |
| **Error Handling** | Centralized, consistent responses |
| **Documentation** | Swagger/OpenAPI 3.0 included |
| **Testing** | Endpoints tested and verified |
| **Security** | No hardcoded secrets |

---

## 📦 Deliverables

- ✅ Complete source code (GitHub)  
- ✅ Detailed README.md (this document)  
- ✅ Swagger / OpenAPI 3.0 documentation  
- ✅ Installation & configuration guide  
- ✅ Docker Compose setup (MongoDB, Redis, Node.js)  
- ✅ Postman collection or HTTP request file  
- ✅ Project planning (Jira/Trello)  
- ✅ Test report  

---

## 🧰 Tech Stack

- **Node.js** / **Express.js**  
- **MongoDB** / **Mongoose**  
- **JWT** / **bcrypt**  
- **Joi** / **Express-Validator**  
- **Redis**  
- **Winston**, **Morgan**  
- **Mocha**, **Chai**, **Supertest**  
- **Swagger** (API documentation)  
- **Docker Compose**  

---

## 📚 API Documentation

Interactive API documentation is available via **Swagger UI**:

