/**
 * User model schema definition and methods.
 *
 * @module models/user
 */
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Task = require("./task");

mongoose.connect(process.env.DB_CONNECTION_URL);

/**
 * Mongoose schema for User.
 *
 * @typedef {Object} User
 * @property {string} name - The name of the user.
 * @property {number} age - The age of the user.
 * @property {string} email - The email address of the user (unique).
 * @property {string} password - The hashed password of the user.
 * @property {Array<{token: string}>} tokens - Array of authentication tokens.
 * @property {Buffer} avatar - The user's avatar image as a buffer.
 * @property {Date} createdAt - Timestamp of creation.
 * @property {Date} updatedAt - Timestamp of last update.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 7,
      trim: true,
      validate(value) {
        if (value.toLowerCase().includes("password")) {
          throw new Error('Password cannot contain "password"');
        }
      },
    },
    tokens: [
      {
        token: {
          type: String,
          required: true,
        },
      },
    ],
    avatar: {
      type: Buffer,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Virtual property for user's tasks.
 *
 * @name tasks
 * @memberof User
 * @type {Array<Task>}
 */
userSchema.virtual("tasks", {
  ref: "Task",
  localField: "_id",
  foreignField: "owner",
});

/**
 * Pre-save middleware to hash password if modified.
 *
 * @function
 * @name userSchema.pre('save')
 * @param {Function} next - Callback to continue middleware chain.
 */
userSchema.pre("save", async function (next) {
  const user = this;
  if (user.isModified("password")) {
    user.password = await bcrypt.hash(user.password, 8);
  }
  next();
});

/**
 * Pre-delete middleware to remove user's tasks when user is deleted.
 *
 * @function
 * @name userSchema.pre('deleteOne')
 * @param {Function} next - Callback to continue middleware chain.
 */
userSchema.pre("deleteOne", async function (next) {
  const user = this;
  await Task.deleteMany({ owner: user._id });
  next();
});

/**
 * Find user by credentials.
 *
 * @function
 * @name User.findByCredentials
 * @param {string} email - User's email.
 * @param {string} password - User's password.
 * @returns {Promise<User>} Resolves with user if credentials are valid.
 * @throws {Error} If login fails.
 */
userSchema.statics.findByCredentials = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Unable to login");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Unable to login");
  }

  return user;
};

/**
 * Generate authentication token for user.
 *
 * @function
 * @name userSchema.methods.generateAuthToken
 * @returns {Promise<string>} JWT authentication token.
 */
userSchema.methods.generateAuthToken = async function () {
  const user = this;
  const token = jwt.sign({ _id: user._id.toString() }, process.env.JWT_SECRET);
  user.tokens = user.tokens.concat({ token });
  await user.save();
  return token;
};

/**
 * Customize JSON output to omit sensitive fields.
 *
 * @function
 * @name userSchema.methods.toJSON
 * @returns {Object} User object without password and tokens.
 */
userSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();
  delete userObject.password;
  delete userObject.tokens;
  return userObject;
};

/**
 * Mongoose User model.
 *
 * @type {mongoose.Model<User>}
 */
const User = mongoose.model("User", userSchema);

module.exports = User;
