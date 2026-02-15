const express = require("express")
const dotenv = require("dotenv")
const dbConnection = require("./config/db")
const cors = require("cors")
const authRoutes = require("./routes/auth.routes")
const projectRoutes = require("./routes/project.routes")
const boardRoutes = require("./routes/board.routes")
const taskListRoutes = require("./routes/taskList.routes")
const taskRoutes = require("./routes/task.route")
const dashoute = require("./routes/dashboard.routes")
const app = express()

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
dbConnection();
dotenv.config()

const port = process.env.PORT || 8000
app.listen(port,()=>{
    console.log(`App running at ${port}`)
})

app.use("/api/user",authRoutes)
app.use("/api/projects",projectRoutes)
app.use("/api/projects",boardRoutes)
app.use("/api/projects",taskListRoutes)
app.use("/api/task",taskRoutes)
app.use("/api/dashboard",dashoute)