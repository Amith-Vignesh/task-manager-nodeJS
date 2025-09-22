const express = require('express');
require('./db/mongoose');
const Task = require('./models/task');
const userRouter = require('./router/userRouter');
const taskRouter = require('./router/taskRouter');

const app = express();
const port = process.env.PORT;

const multer = require('multer');
const upload = multer({
  dest: 'images'
});

app.post('/upload', upload.single('upload'), (req, res) => {
  res.send();
})


app.use(express.json());
app.use(userRouter);
app.use(taskRouter);

// Example route to test server
app.get('/test', (req, res) => {
  res.send('Task Manager API is running');
});


app.listen(port, () => {
  console.log(`Server is up on port ${port}`);
});