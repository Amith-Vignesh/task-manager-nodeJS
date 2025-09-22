const express = require('express');
const Task = require('../models/task');
const auth = require('../middleware/auth');

const taskRouter = new express.Router();


taskRouter.post('/tasks', auth, async (req, res) => {
  // const task = new Task(req.body);
    const task = new Task({
      ...req.body,
      owner: req.user._id
    })
    try {
        await task.save();
        res.status(201).send(task);
    } catch (e) {
        res.status(400).send(e);
    }
});



taskRouter.patch('/tasks/:id', auth, async(req, res) =>{

  const taskUpdatesReqParam = Object.keys(req.body);
  const taskParam = ['description','completed'];
  const validateTaskParam = taskUpdatesReqParam.every((taskUpdate) => taskParam.includes(taskUpdate));
  if(!validateTaskParam){
    res.status(400).send({error: 'Invalid params'})
  }

  try{
    const _id = req.params.id;
    // const tasks = await Task.findByIdAndUpdate(_id, req.body, {new: true, runValidators: true})
    const tasks = await Task.findOne({_id, owner: req.user._id});
    if(!tasks){
      res.status(404).send();
    }
    taskUpdatesReqParam.forEach((update)=>{
      tasks[update] = req.body[update];
    })
    await tasks.save();
    res.send(tasks);
  } catch(e) {
    res.status(500).send(e.message);
  }

})

taskRouter.delete('/tasks/:id', auth, async(req, res) => {

  const _id = req.params.id;
  try{
    const tasks = await Task.findOneAndDelete({_id, owner: req.user._id});
    if(!tasks){
      res.status(404).send();
    }
    res.send(tasks);

  }catch(e){
    res.status(500).send(e.message);
  }

})

// Get /tasks?completed=true
// Get /tasks?limit=10&skip=20
// Get /tasks?sortBy=createdAt:desc
taskRouter.get('/tasks', auth, async(req, res) => {
  try{
    // const tasks = await Task.find({ owner: req.user._id });

    const match = {};
    const sort = {};

    if(req.query.completed){
      match.completed = req.query.completed === 'true';
    }

    if(req.query.sortBy){
      const parts = req.query.sortBy.split(':');
      sort[parts[0]] = parts[1] === 'desc' ? -1 : 1;
    }

    await req.user.populate({
      path: 'tasks',
      match,
      options: {
        limit: parseInt(req.query.limit),
        skip: parseInt(req.query.skip),
        sort
      }
    });
    res.status(200).send(req.user.tasks);

  }catch (e){
    res.status(500).send(e.message);
  }
});


taskRouter.get('/tasks/:id',auth, async(req, res)=>{

  try{
    const _id = req.params.id
    const task = await Task.findOne({_id, owner: req.user._id});
    if(!task){
      res.status(404).send();
    }
    res.send(task);

  }catch(e){
    res.status(500).send(e.message);
  }

});

module.exports = taskRouter;