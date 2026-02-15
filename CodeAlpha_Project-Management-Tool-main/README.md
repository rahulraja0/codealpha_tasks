# 🗂️ Project Management Tool

A full-stack **Project Management Tool** that allows users to manage projects, boards, task lists, and tasks with proper role-based access. Designed to streamline collaboration while ensuring only authorized actions are permitted.

---

## 🚀 Features

### 👤 Authentication
- User registration (create account)
- User login with JWT-based authentication

### 📁 Project Management
- Create a new project
- Project creator becomes the **Owner**
- Only the **Owner** can add members to the project
- Members **cannot be re-added** once removed

### 👥 Member Management
- Add members to a project (Owner only)
- Assign tasks only to added members

### 📌 Board & Task Management
- Create boards inside a project
- Edit and delete boards
- Create task lists inside boards
- Create tasks inside task lists
- Assign tasks to project members

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Tailwind CSS

### Backend
- Node.js
- Express.js

### Database
- MongoDB (MongoDB Atlas)

### Tools
- Postman (API testing)
- JWT (Authentication)

---

## ⚙️ Environment Variables

Create a `.env` file inside the **backend** directory and add the following:

```
PORT= "YOUR PORT NUMBER"
MONGO_URL= "YOUR MONGO URL"
JWT_SECRET= "YOUR JWT KEY"
```


---

## ▶️ Getting Started

### 1️⃣ Clone the Repository
```
git clone https://github.com/Pradeep-GS/CodeAlpha_Project-Management-Tool
cd project-management-tool
```

### 2️⃣ Backend Setup
```
cd BackEnd
npm install
npm run dev
```

### 3️⃣ Frontend Setup
```
cd FrontEnd
npm install
npm run dev
```

---

## 🔐 Authorization Rules

- Only authenticated users can access projects
- Only project **owners** can:
  - Add members
  - Manage member access
- Boards can be:
  - Created
  - Edited
  - Deleted
- Removed members **cannot be re-added**

---

