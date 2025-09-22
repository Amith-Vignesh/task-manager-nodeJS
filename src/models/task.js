const mongoose = require("mongoose");

/**
 * Mongoose schema for a Task.
 *
 * @typedef {Object} Task
 * @property {string} description - The description of the task. Required and trimmed.
 * @property {boolean} [completed=false] - The completion status of the task. Defaults to false.
 * @property {mongoose.Schema.Types.ObjectId} owner - The ID of the user who owns the task. Required.
 * @property {Date} createdAt - Timestamp of when the task was created.
 * @property {Date} updatedAt - Timestamp of when the task was last updated.
 */
const taskSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
