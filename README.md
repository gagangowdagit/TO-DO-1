# 📝 Todo Application

A full-stack **Todo Management Application** built using **React, Spring Boot, and MongoDB**. This project demonstrates CRUD operations, REST API development, frontend-backend integration, and database connectivity in a modern web application.

---

## 📌 Project Overview

This application allows users to manage their daily tasks efficiently. Users can create, view, update, and delete todos through a clean web interface. The frontend communicates with the backend using REST APIs, while MongoDB stores all todo data.

---

## ✨ Features

* ✅ Add a new todo
* 📋 View all todos
* ✏️ Update todo status (Pending ↔ Completed)
* 🗑️ Delete todos
* 🔄 Real-time synchronization between frontend and backend
* 💾 Persistent storage using MongoDB
* 🌐 RESTful API architecture

---

## 🛠️ Tech Stack

### Frontend

* React.js
* JavaScript (ES6+)
* Axios
* HTML5
* CSS3

### Backend

* Spring Boot
* Java
* Spring Data MongoDB
* Maven

### Database

* MongoDB

### Tools Used

* Visual Studio Code
* Postman
* MongoDB Compass
* Git
* GitHub

---

## 🏗️ Project Architecture

```text
                User
                  │
                  ▼
          React Frontend
                  │
          Axios HTTP Requests
                  │
                  ▼
      Spring Boot REST APIs
                  │
       Spring Data MongoDB
                  │
                  ▼
             MongoDB Database
```

---

## 📁 Project Structure

```text
Todo-App/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── to-do-backend/
│   ├── src/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   └── resources/
│   └── pom.xml
│
└── README.md
```

---

## 🔗 REST APIs

| Method | Endpoint          | Description       |
| ------ | ----------------- | ----------------- |
| GET    | `/api/todos`      | Fetch all todos   |
| POST   | `/api/todos`      | Create a new todo |
| PUT    | `/api/todos/{id}` | Update a todo     |
| DELETE | `/api/todos/{id}` | Delete a todo     |

---

## 🗄️ MongoDB Document

```json
{
  "_id": "687abc123456",
  "title": "Learn Spring Boot",
  "description": "Build Todo REST APIs",
  "completed": false
}
```

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/your-username/Todo-App-React-SpringBoot-MongoDB.git
```

### Backend

```bash
cd to-do-backend
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The application will be available at:

* Frontend: `http://localhost:5173`
* Backend: `http://localhost:8080`

---

## 📚 What I Learned

### React

* Functional Components
* JSX
* Props
* State Management (`useState`)
* Side Effects (`useEffect`)
* Component-Based Architecture
* API Integration using Axios

### Spring Boot

* Creating REST APIs
* MVC Architecture
* Dependency Injection
* Service Layer
* Repository Layer
* Controller Layer
* CRUD Operations
* Exception Handling Basics

### MongoDB

* NoSQL Database Concepts
* Collections and Documents
* CRUD Operations
* MongoDB Compass
* Spring Data MongoDB Integration

### Git & GitHub

* Repository Initialization
* Branch Management
* Commit Workflow
* Version Control
* Publishing Projects on GitHub

---

## 💡 Future Enhancements

* 🔍 Search todos
* 📝 Edit title and description
* 📅 Due dates
* 📂 Filter (All / Pending / Completed)
* 🔐 User Authentication (JWT)
* 🌙 Dark Mode
* 📱 Responsive Design
* ☁️ Cloud Deployment (Vercel + Render + MongoDB Atlas)

---

## 📸 Screenshots

You can add screenshots here after running the application.

```text
Home Page

[ Screenshot ]

Todo List

[ Screenshot ]
```

---

## 👨‍💻 Author

**Gagan Gowda**

Computer Science & Engineering Student

Interested in:

* Full Stack Development
* Java & Spring Boot
* React.js
* DevOps
* Software Development

---

## ⭐ Acknowledgements

This project was developed to strengthen my understanding of full-stack web development by integrating a React frontend, a Spring Boot backend, and MongoDB into a complete CRUD application.

If you found this project useful, feel free to ⭐ star the repository.
