# 📝 Todo Application

A personal workspace built with **React and Spring Boot**. Organize tasks and important links into shared sections, attach local files, track progress, and review activity in Analytics.

---

## 📌 Project Overview

The app has three main views: **ToDo**, **Links**, and **Analytics**. ToDo tasks and saved links use the same sections such as Personal, Professional, and Trading. Each task has a subject, description, status, and optional local file attachment. Link cards show a title with Copy, Open, Edit, and Delete actions without displaying the URL.

---

## ✨ Features

* 🗂️ Create, switch between, rename, and delete empty todo sections (right-click a section)
* ✅ Add, edit, and delete todos with a subject, description, status, and section
* 📎 Attach and download local files
* 🔗 Save, categorize, copy, open, edit, and delete important links
* 📊 Review overall and per-section counts for Pending, In progress, Hold, and Completed in Analytics
* 🌗 Switch between light and dark themes (preference is remembered)
* 💾 Persist every change to a local CSV file and load it on startup
* 🌐 REST API with no database dependency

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
* Maven

### Local storage

* CSV file at `to-do-backend/data/todos.csv`
* CSV file at `to-do-backend/data/links.csv`
* Attachments in `to-do-backend/data/attachments/`

### Tools Used

* Visual Studio Code
* Postman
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
           CSV + local files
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
| GET    | `/api/sections`   | Fetch sections    |
| POST   | `/api/sections`   | Add a section     |
| PUT    | `/api/sections/{id}` | Rename a section |
| DELETE | `/api/sections/{id}` | Delete an empty section |
| GET    | `/api/links` | Fetch saved links |
| POST   | `/api/links` | Save a link |
| PUT    | `/api/links/{id}` | Edit a link |
| DELETE | `/api/links/{id}` | Delete a link |
| GET    | `/api/todos`      | Fetch all todos   |
| POST   | `/api/todos`      | Create a todo (multipart form) |
| PUT    | `/api/todos/{id}` | Update a todo     |
| DELETE | `/api/todos/{id}` | Delete a todo     |
| GET    | `/api/files/{id}` | Download an attachment |

---

## 📄 Todo API response

```json
{
  "id": "generated-uuid",
  "sectionId": "personal",
  "subject": "Learn Spring Boot",
  "description": "Build Todo REST APIs",
  "status": "in-progress",
  "attachmentId": null,
  "localFileName": null
}
```

---

## 🚀 Getting Started

### Clone the repository

```bash
git clone https://github.com/gagangowdagit/TO-DO-1.git
```

### One-click startup on Windows

After the one-time setup (`npm install` in `frontend`), double-click `Start-Daybook.bat` in the project root. It starts any missing services, waits for the backend API and frontend to become ready, then opens the app in your browser. The backend starts in `to-do-backend`, so it continues using the same CSV and attachment folders. The launcher does not modify or clear saved data.

### Backend

```bash
cd to-do-backend
.\mvnw.cmd spring-boot:run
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

The backend creates the CSV files and attachments directory automatically. It saves changes as they happen, so closing the app does not depend on a final shutdown save. Keep the `to-do-backend/data/` folder to preserve your todos, links, and attachments; it is excluded from Git.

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

### Backend storage

* CSV-backed storage without a database
* Local file attachments
* Startup loading and save-on-change persistence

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
* ☁️ Cloud Deployment (Vercel + Render)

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

This project was developed to strengthen my understanding of full-stack web development by integrating a React frontend and a Spring Boot backend into a complete CRUD application.

If you found this project useful, feel free to ⭐ star the repository.
