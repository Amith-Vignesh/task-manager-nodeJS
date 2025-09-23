

/**
 * Integration tests for Task API endpoints.
 * 
 * Uses Supertest to simulate HTTP requests to the Express app.
 * 
 * Setup:
 * - Imports required modules and fixtures.
 * - Runs `setupDatabase` before each test to ensure a clean state.
 * 
 * Tests:
 * - should create task for user: Verifies that a user can create a task and that it is saved in the database.
 * - should fetch user tasks: Ensures that only the authenticated user's tasks are fetched.
 * - should not delete other users tasks: Checks that a user cannot delete tasks belonging to another user.
 */

const request = require("supertest");
const app = require("../src/app");
const Task = require("../src/models/task");
const { setupDatabase, userOneId, userOne, taskOne, taskTwo, taskThree } = require("./fixtures/db");

beforeEach(setupDatabase);

test('should create task for user', async () => {
   const response = await request(app)
        .post('/tasks')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send({
            description: 'From my test',
            completed: false
        }).expect(201);

    const task = await Task.findById(response.body._id);
    expect(task).not.toBeNull();
    expect(task.completed).toBe(false);
});

test('should fetch user tasks', async () => {
    const response = await request(app)
        .get('/tasks')
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(200);

    expect(response.body.length).toBe(2);
});

test('should not delete other users tasks', async () => {
     await request(app)
        .delete(`/tasks/${taskThree._id}`)
        .set('Authorization', `Bearer ${userOne.tokens[0].token}`)
        .send()
        .expect(404);

    const task = await Task.findById(taskThree._id);
    expect(task).not.toBeNull();
});
