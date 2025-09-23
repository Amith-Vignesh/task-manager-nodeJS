const express = require("express");
const User = require("../models/user");
const auth = require("../middleware/auth");
const multer = require("multer");
const sharp = require("sharp");
const { sendWelcomeEmail, sendGoodByeEmail } = require("../emails/account");

const userRouter = new express.Router();

/**
 * Create a new user.
 * @route POST /users
 * @group Users
 * @param {object} req.body - User data
 * @returns {object} 201 - Created user object
 * @returns {Error} 400 - Validation error
 */
userRouter.post("/users", async (req, res) => {
  const user = new User(req.body);
  try {
    await user.save();
    sendWelcomeEmail(user.email, user.name);
    const token = await user.generateAuthToken();
    res.status(201).send({ user, token });
  } catch (e) {
    res.status(400).send(e);
  }
});

/**
 * Login a user.
 * @route POST /users/login
 * @group Users
 * @param {object} req.body - User credentials
 * @returns {object} 200 - User object with auth token
 * @returns {Error} 400 - Invalid credentials
 */
userRouter.post("/users/login", async (req, res) => {
  try {
    const user = await User.findByCredentials(
      req.body.email,
      req.body.password
    );
    const token = await user.generateAuthToken();
    res.status(200).send({ user, token });
  } catch (e) {
    res.status(400).send(e);
  }
});

/**
 * Logout a user.
 * @route POST /users/logout
 * @group Users
 * @auth Middleware to authenticate user
 * @returns {object} 200 - Success message
 * @returns {Error} 500 - Server error
 */
userRouter.post("/users/logout", auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => {
      return token.token !== req.token;
    });
    await req.user.save();
    res.send();
  } catch (e) {
    res
      .status(500)
      .send({ error: "Failed to logout user", details: e.message });
  }
});

/**
 *
 * @route POST /users/logoutAll
 * @group Users
 * @auth Middleware to authenticate user
 * @returns {object} 200 - Success message
 * @returns {Error} 500 - Server error
 */
userRouter.post("/users/logoutAll", auth, async (req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.send();
  } catch (e) {
    res
      .status(500)
      .send({ error: "Failed to logout user", details: e.message });
  }
});

/**
 * Fetch all users.
 * @route GET /users
 * @group Users
 * @returns {object} 200 - List of users
 * @returns {Error} 500 - Server error
 */
userRouter.get("/users", async (req, res) => {
  try {
    const users = await User.find({});
    res.send(users);
  } catch (e) {
    res
      .status(500)
      .send({ error: "Failed to fetch users", details: e.message });
  }
});

/**
 * Fetch the authenticated user's profile.
 * @route GET /users/me
 * @group Users
 * @auth Middleware to authenticate user
 * @returns {object} 200 - User object
 * @returns {Error} 500 - Server error
 */
userRouter.get("/users/me", auth, async (req, res) => {
  res.send(req.user);
});

/**
 * Update the authenticated user's profile.
 * @route PATCH /users/me
 * @group Users
 * @auth Middleware to authenticate user
 * @param {object} req.body - Fields to update (name, email, password, age)
 * @returns {object} 200 - Updated user object
 * @returns {Error} 400 - Invalid updates
 * @returns {Error} 500 - Server error
 * */
userRouter.patch("/users/me", auth, async (req, res) => {
  const updates = Object.keys(req.body);
  const allowedUpdates = ["name", "email", "password", "age"];
  const isValidOperation = updates.every((update) =>
    allowedUpdates.includes(update)
  );

  if (!isValidOperation) {
    return res.status(400).send({ error: "Invalid updates!" });
  }
  try {
    const user = req.user;
    updates.forEach((update) => {
      req.user[update] = req.body[update];
    });
    await req.user.save();
    res.send(user);
  } catch (e) {
    res
      .status(500)
      .send({ error: "Failed to update user", details: e.message });
  }
});

/**
 * Delete the authenticated user's profile.
 * @route DELETE /users/me
 * @group Users
 * @auth Middleware to authenticate user
 * @returns {object} 200 - Success message
 * @returns {Error} 500 - Server error
 */
userRouter.delete("/users/me", auth, async (req, res) => {
  try {
    await req.user.deleteOne();
    console.log(req.user);
    sendGoodByeEmail(req.user.email, req.user.name);
    res.status(200).send({ message: "User deleted successfully" });
  } catch (e) {
    res.status(500).send({
      error: "Error in deleting the user",
      details: e.message,
    });
  }
});

/** multer is used to handle file upload */
const upload = multer({
  /** 'dest' is used to store that image file to specific folder mentioned, in our code we are storing that in MongoDB */
  // dest: 'avatars',
  limits: {
    fileSize: 1000000,
  },
  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png)/)) {
      return cb(new Error("Please Upload Image"));
    }
    cb(null, true);
  },
});

/**
 * Route to upload avatar image for the authenticated user.
 * @route POST /users/me/avatar
 * @auth Middleware to authenticate user
 * @middleware multer to handle file upload
 * @returns {object} 200 - User object with avatar
 * @returns {Error} 400 - Invalid file upload
 * @returns {Error} 500 - Server error
 */
userRouter.post(
  "/users/me/avatar",
  auth,
  upload.single("avatar"),
  async (req, res) => {
    /** sharp node package is used to resize the picture and store it like in buffer format */
    const SharpBuffer = await sharp(req.file.buffer)
      .png()
      .resize({ width: 250, height: 250 })
      .toBuffer();

    /** alternatively we can store the image in buffer format without resizing */
    // req.user.avatar = req.file.buffer;

    req.user.avatar = SharpBuffer;
    await req.user.save();
    res.status(200).send(req.user);
  },
  (error, req, res, next) => {
    res.status(400).send({ error: error.message });
  }
);

/** Route to delete avatar image for the authenticated user.
 *
 * @route DELETE /users/me/avatar
 * @auth Middleware to authenticate user
 * @returns {object} 200 - User object with avatar
 * @returns {Error} 500 - Server error
 * */
userRouter.delete("/users/me/avatar", auth, async (req, res) => {
  try {
    req.user.avatar = undefined;
    await req.user.save();
    res.status(200).send(req.user);
  } catch (e) {
    res
      .status(500)
      .send({ error: "Unable to delete the avatar", details: e.message });
  }
});

/** Route to fetch avatar image for the authenticated user.
 * @route GET /users/me/avatar
 * @auth Middleware to authenticate user
 * @returns {object} 200 - Avatar image
 * @returns {Error} 404 - Avatar not found
 * @returns {Error} 500 - Server error
 * */
userRouter.get("/users/me/avatar", auth, (req, res) => {
  try {
    if (!req.user.avatar) {
      res.status(404).send("Avatar is not uploaded for this user");
    }
    res.set("Content-Type", "image/png");
    res.send(req.user.avatar);
  } catch (e) {
    res
      .status(500)
      .send({ error: "Unable to get the avatar", details: e.message });
  }
});

/** Route to fetch avatar image by user ID.
 * @route GET /users/:id/avatar
 * @param {string} req.params.id - User ID
 * @returns {object} 200 - Avatar image
 * @returns {Error} 404 - User or avatar not found
 * @returns {Error} 500 - Server error
 * */
userRouter.get("/users/:id/avatar", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !user.avatar) {
      res.status(404).send("Avatar is not found");
    }

    res.set("Content-Type", "image/png");
    res.send(user.avatar);
  } catch (e) {
    res
      .status(500)
      .send({ error: "Unable to get the avatar", details: e.message });
  }
});

module.exports = userRouter;
