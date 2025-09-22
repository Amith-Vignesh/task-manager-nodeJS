/**
 * MongoDB connection and basic CRUD operations using the native MongoDB driver.
 *
 * This script connects to a MongoDB database, creates a collection if it doesn't exist,
 * performs basic CRUD operations, and closes the connection.
 */

const { MongoClient, ObjectId } = require('mongodb');

const connectionURL = 'mongodb://127.0.0.1:27017';
const databaseName = 'task-manager';

async function main() {
  try {
    const client = await MongoClient.connect(connectionURL);
    console.log('Connected to database');

    const db = client.db(databaseName);
    console.log('Database name:', db.databaseName);

    // Example: create collection if not exists
    const collection = db.collection('users');
    console.log('Collection ready:', collection.collectionName);

    // Example: insert a single document
    // const user = { name: 'Amith', age: 25, email: 'amith@gmail.com' };
    // const result = await collection.insertOne(user);
    // console.log('User inserted with ID:', result.insertedId);

    // Example: find a single user
    // const foundUser = await collection.findOne({ name: 'Amith' });
    // console.log('Found user:', foundUser);

    // Example: update a single user
    // const updateResult = await collection.updateOne(
    //   { name: 'Amith' },
    //   { $set: { age: 25 } }
    // );
    // console.log('Updated user count:', updateResult.modifiedCount, 'id: ', updateResult);



    // Example: find multiple users
    // const foundUsers = await collection.find({ age: 25 }).toArray();
    // console.log('Found users:', foundUsers);

    // Example: insert multiple documents
    // const users = [
    //   { name: 'Amith', age: 26, email: 'amith@example.com' },
    //   { name: 'Vicky', age: 32, email: 'bob@example.com' },
    // ];
    // const insertManyResult = await collection.insertMany(users);
    // console.log('Users inserted with IDs:', insertManyResult.insertedIds);

    // Example: update multiple users

    // const updatedUsers = await collection.updateMany(
    //   { age: 25 },
    //   { $set: { age: 26 } }
    // );
    // console.log('Updated user count:', updatedUsers.modifiedCount);

    // Example: delete a user
    // const deleteUser = await collection.deleteOne({ name: 'Amith' });
    // console.log('Deleted user count:', deleteUser.deletedCount);

    // Example: delete multiple users
    const deleteUsers = await collection.deleteMany({ age: 26 });
    console.log('Deleted user count:', deleteUsers.deletedCount);


    // Close connection
    await client.close();
  } catch (error) {
    console.error('Unable to proceed with database operations:', error);
  }
}

main();
