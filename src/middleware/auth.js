const jwt = require("jsonwebtoken");
const User = require("../models/user");

/**
 * Authentication middleware for verifying JWT tokens and attaching the authenticated user to the request object.
 *
 * Verifies the JWT token in the Authorization header, and if valid, attaches the authenticated user to the request object.
 *
 * @throws Will respond with 401 status if authentication fails.
 * @returns {undefined} - Does not return a value.
 */
const auth = async (req, res, next) => {
  try {
    const token = req.header("Authorization").replace("Bearer ", "");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findOne({
      _id: decoded._id,
      "tokens.token": token,
    });

    if (!user) {
      throw new Error();
    }

    req.token = token;
    req.user = user;
    next();
  } catch (error) {
    res.status(401).send({ error: "Please authenticate." });
    // console.log(error);
  }
};
module.exports = auth;
