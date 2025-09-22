/**
 * Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js.
 * It provides a straightforward, schema-based solution to model application data,
 * includes built-in type casting, validation, query building, business logic hooks, and more.
 * @module mongoose
 */
const mongoose = require("mongoose");
mongoose.connect(process.env.DB_CONNECTION_URL);
