/**
 * Express router for handling task-related operations.
 * 
 * @module taskRouter
 */

const express = require("express");
const Task = require("../models/task");
const auth = require("../middleware/auth");

const taskRouter = new express.Router();

/**
 * Create a new task for the authenticated user.
 *
 * @route POST /tasks
 * @group Tasks
 * @param {object} req.body - Task data
 * @returns {object} 201 - Created task object
 * @returns {Error} 400 - Validation error
 */
taskRouter.post("/tasks", auth, async (req, res) => {
  const task = new Task({
    ...req.body,
    owner: req.user._id,
  });
  try {
    await task.save();
    res.status(201).send(task);
  } catch (e) {
    res.status(400).send(e);
  }
});


/**
 * Update an existing task for the authenticated user.
 *
 * @route PATCH /tasks/:id
 * @group Tasks
 * @param {string} req.params.id - Task ID
 * @param {object} req.body - Fields to update (description, completed)
 * @returns {object} 200 - Updated task object
 * @returns {Error} 400 - Invalid params
 * @returns {Error} 404 - Task not found
 * @returns {Error} 500 - Server error
 */
taskRouter.patch("/tasks/:id", auth, async (req, res) => {
  const taskUpdatesReqParam = Object.keys(req.body);
  const taskParam = ["description", "completed"];
  const validateTaskParam = taskUpdatesReqParam.every((taskUpdate) =>
    taskParam.includes(taskUpdate)
  );
  if (!validateTaskParam) {
    res.status(400).send({ error: "Invalid params" });
  }

  try {
    const _id = req.params.id;
    // const tasks = await Task.findByIdAndUpdate(_id, req.body, {new: true, runValidators: true})
    const tasks = await Task.findOne({ _id, owner: req.user._id });
    if (!tasks) {
      res.status(404).send();
    }
    taskUpdatesReqParam.forEach((update) => {
      tasks[update] = req.body[update];
    });
    await tasks.save();
    res.send(tasks);
  } catch (e) {
    res.status(500).send(e.message);
  }
});


/**
 * Delete a task for the authenticated user.
 *
 * @route DELETE /tasks/:id
 * @group Tasks
 * @param {string} req.params.id - Task ID
 * @returns {object} 200 - Deleted task object
 * @returns {Error} 404 - Task not found
 * @returns {Error} 500 - Server error
 */
taskRouter.delete("/tasks/:id", auth, async (req, res) => {
  const _id = req.params.id;
  try {
    const tasks = await Task.findOneAndDelete({ _id, owner: req.user._id });
    if (!tasks) {
      res.status(404).send();
    }
    res.send(tasks);
  } catch (e) {
    res.status(500).send(e.message);
  }
});

/**
 * Get all tasks for the authenticated user with optional filtering, pagination, and sorting.
 *
 * @route GET /tasks
 * @group Tasks
 * @param {boolean} [req.query.completed] - Filter by completion status
 * @param {number} [req.query.limit] - Limit number of results
 * @param {number} [req.query.skip] - Skip number of results
 * @param {string} [req.query.sortBy] - Sort by field and order (e.g., createdAt:desc)
 * @returns {object[]} 200 - Array of task objects
 * @returns {Error} 500 - Server error
 */
// Get /tasks?completed=true
// Get /tasks?limit=10&skip=20
// Get /tasks?sortBy=createdAt:desc
taskRouter.get("/tasks", auth, async (req, res) => {
  try {
    /**
     * Alternative approach without using virtual populate:
     */
    // const tasks = await Task.find({ owner: req.user._id });

    const match = {};
    const sort = {};

    if (req.query.completed) {
      match.completed = req.query.completed === "true";
    }

    if (req.query.sortBy) {
      const parts = req.query.sortBy.split(":");
      sort[parts[0]] = parts[1] === "desc" ? -1 : 1;
    }

    await req.user.populate({
      path: "tasks",
      match,
      options: {
        limit: parseInt(req.query.limit),
        skip: parseInt(req.query.skip),
        sort,
      },
    });
    res.status(200).send(req.user.tasks);
  } catch (e) {
    res.status(500).send(e.message);
  }
});

/**
 * Get a specific task by ID for the authenticated user.
 *
 * @route GET /tasks/:id
 * @group Tasks
 * @param {string} req.params.id - Task ID
 * @returns {object} 200 - Task object
 * @returns {Error} 404 - Task not found
 * @returns {Error} 500 - Server error
 */
taskRouter.get("/tasks/:id", auth, async (req, res) => {
  try {
    const _id = req.params.id;
    const task = await Task.findOne({ _id, owner: req.user._id });
    if (!task) {
      res.status(404).send();
    }
    res.send(task);
  } catch (e) {
    res.status(500).send(e.message);
  }
});

module.exports = taskRouter;
