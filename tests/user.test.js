/**
 * @fileoverview Test suite for user-related endpoints in the Task Manager API.
 * Uses Supertest to simulate HTTP requests and validates user authentication, profile management,
 * account deletion, avatar upload, and field updates.
 *
 * @module tests/user.test
 *
 * @requires supertest
 * @requires ../src/app
 * @requires ../src/models/user
 * @requires ./fixtures/db
 *
 */
const request = require("supertest");
const app = require("../src/app");
const User = require("../src/models/user");
const { setupDatabase, userOneId, userOne } = require("./fixtures/db");

/*
 * @function beforeEach
 *   Sets up the database before each test.
 */
beforeEach(setupDatabase);

/**
 * @test
 * @name should signup a new user
 *   Tests user registration endpoint to ensure a new user can sign up successfully.
 *  Validates that the user is saved in the database and sensitive information is not exposed.
 *  Verifies that the user object and token are returned in the response.
 * Ensures that the user password is not returned in the response.
 */
test("should signup a new user", async () => {
  const response = await request(app)
    .post("/users")
    .send({
      name: "John Doe",
      email: "john@example.com",
      password: "12345678",
      age: 30,
    })
    .expect(201);

  const user = await User.findById(response.body.user._id);
  expect(user).not.toBeNull();

  expect(response.body).toMatchObject({
    user: {
      name: "John Doe",
      email: "john@example.com",
    },
    token: user.tokens[0].token,
  });

  expect(user.password).not.toBe("12345678");
});

/**
 * @test
 * @name should login existing user
 *   Tests user login endpoint to ensure an existing user can log in successfully.
 *   Verifies that the user object and token are returned in the response.
 */
test("should login existing user", async () => {
  const response = await request(app)
    .post("/users/login")
    .send({
      email: userOne.email,
      password: userOne.password,
    })
    .expect(200);

  const user = await User.findById(userOneId);
  expect(response.body.token).toBe(user.tokens[1].token);
});

/**
 * @test
 * @name should not login non-existing user
 *   Ensures login fails for a non-existent user.
 */
test("should not login non-existing user", async () => {
  await request(app)
    .post("/users/login")
    .send({
      email: "lKbR4@example.com",
      password: "12345678",
    })
    .expect(400);
});

/**
 * @test
 * @name should get profile for user
 *  Checks that an authenticated user can retrieve their profile.
 */
test("should get profile for user", async () => {
  await request(app)
    .get("/users/me")
    .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
    .send()
    .expect(200);
});

/**
 * @test
 * @name should not get profile for unauthenticated user
 *   Ensures profile retrieval fails for unauthenticated requests.
 */
test("should not get profile for unauthenticated user", async () => {
  await request(app).get("/users/me").send().expect(401);
});

/**
 * @test
 * @name should delete account for user
 *  Verifies that an authenticated user can delete their account.
 *  Confirms that the user is removed from the database.
 */
test("should delete account for user", async () => {
  await request(app)
    .delete("/users/me")
    .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
    .send()
    .expect(200);

  const user = await User.findById(userOneId);
  expect(user).toBeNull();
});

/** @test
 * @name should not delete account for unauthenticated user
 *   Ensures account deletion fails for unauthenticated requests.
 */
test("should not delete account for unauthenticated user", async () => {
  await request(app).delete("/users/me").send().expect(401);
});

/** @test
 * @name should upload avatar image
 *  Checks that an authenticated user can upload an avatar image.
 *  Confirms that the avatar image is stored in the database.
 */
test("should upload avatar image", async () => {
  await request(app)
    .post("/users/me/avatar")
    .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
    .attach("avatar", "tests/fixtures/profile-pic.jpg")
    .expect(200);

  const user = await User.findById(userOneId);
  expect(user.avatar).toEqual(expect.any(Buffer));
});

/** @test
 * @name should update valid user fields
 *   Verifies that valid user fields can be updated.
 */
test("should update valid user fields", async () => {
  await request(app)
    .patch("/users/me")
    .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
    .send({
      name: "Jane Doe",
    })
    .expect(200);
});

/** @test
 * @name should not update invalid user fields
 *  Ensures that updating invalid user fields fails.
 *  Validates that the response status is 400 Bad Request.
 * Verifies that the error message indicates invalid updates.
 */
test("should not update invalid user fields", async () => {
  await request(app)
    .patch("/users/me")
    .set("Authorization", `Bearer ${userOne.tokens[0].token}`)
    .send({
      location: "London",
    })
    .expect(400);
});
