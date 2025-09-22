const express = require("express");
require("./db/mongoose");
const userRouter = require("./router/userRouter");
const taskRouter = require("./router/taskRouter");

const app = express();
const port = process.env.PORT;

app.use(express.json());
app.use(userRouter);
app.use(taskRouter);

// Example route to test server is running
app.get("/test", (req, res) => {
  res.send("Task Manager API is running");
});

app.listen(port, () => {
  console.log(`Server is up on port ${port}`);
});
