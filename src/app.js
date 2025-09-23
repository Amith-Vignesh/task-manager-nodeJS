/**
 * Express application setup for Task Manager API.
 * 
 * - Initializes Express app.
 * - Connects to MongoDB via Mongoose.
 * - Registers user and task routers for handling respective routes.
 * - Parses incoming JSON requests.
 * - Provides a test route at `/test` to verify server status.
 * 
 * @module app
 * @requires express
 * @requires ./db/mongoose
 * @requires ./router/userRouter
 * @requires ./router/taskRouter
 * @returns {Express.Application} Configured Express application instance.
 */

const express = require("express");
require("./db/mongoose");
const userRouter = require("./router/userRouter");
const taskRouter = require("./router/taskRouter");

const app = express();

app.use(express.json());
app.use(userRouter);
app.use(taskRouter);

// Example route to test server is running
app.get("/test", (req, res) => {
  res.send("Task Manager API is running");
});

module.exports = app;

