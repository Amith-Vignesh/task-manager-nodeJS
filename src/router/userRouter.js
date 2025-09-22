const express = require('express');
const User = require('../models/user');
const auth = require('../middleware/auth');
const multer = require('multer');
const sharp = require('sharp');
const {sendWelcomeEmail, sendGoodByeEmail} = require('../emails/account')

const userRouter = new express.Router()


userRouter.post('/users', async (req, res) => {
  const user = new User(req.body);
  try {
    await user.save();
    sendWelcomeEmail(user.email, user.name);
    const token = await user.generateAuthToken();
    res.status(201).send({user, token});
  } catch (e) {
    res.status(400).send(e);
  }
});

userRouter.post('/users/login', async(req, res) => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password);
    const token = await user.generateAuthToken();
    res.status(200).send({user, token});
  } catch(e) {
    res.status(400).send(e);
  }
});

userRouter.post('/users/logout', auth, async(req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((token) => {
      return token.token !== req.token;
    });
    await req.user.save();
    res.send();
  } catch (e) {
    res.status(500).send({ error: 'Failed to logout user', details: e.message });
  }
});

userRouter.post('/users/logoutAll', auth, async(req, res) => {
  try {
    req.user.tokens = [];
    await req.user.save();
    res.send();
  } catch (e) {
    res.status(500).send({ error: 'Failed to logout user', details: e.message });
  }
});

userRouter.get('/users', async (req, res) => {
  try {
    const users = await User.find({});
    res.send(users);
  } catch (e) {
    res.status(500).send({ error: 'Failed to fetch users', details: e.message });
  }
});

userRouter.get('/users/me', auth, async (req, res) => {
  res.send(req.user);
});

userRouter.patch('/users/me', auth, async(req, res) => {

  const updates = Object.keys(req.body);
  const allowedUpdates = ['name', 'email', 'password', 'age'];
  const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

  if (!isValidOperation) {
    return res.status(400).send({ error: 'Invalid updates!' });
  }

  try{

    const user = req.user;
    updates.forEach((update) => {
      req.user[update] = req.body[update]});
    await req.user.save();
    res.send(user);

  }catch(e){
    res.status(500).send({ error: 'Failed to update user', details: e.message });
  }
})

// userRouter.delete('/users/:id', async(req, res) => {
//   try{
//     const _id = req.params.id;
//     const user = await User.findByIdAndDelete(_id);
//     if(!user){
//       return res.status(404).send();
//     }
//     res.send(user);
//   }catch(e){
//     res.status(500).send({ error: 'Failed to delete user', details: e.message });
//   }
// });

userRouter.delete('/users/me', auth, async (req, res) => {
  try {
    await req.user.deleteOne();
    console.log(req.user);
    sendGoodByeEmail(req.user.email, req.user.name);
    res.status(200).send({ message: 'User deleted successfully' });

  } catch (e) {
    res.status(500).send({
      error: 'Error in deleting the user',
      details: e.message
    });
  }
});


const upload = multer({
  /** 'dest' is used to store that image file to specific folder mentioned, in our code we are storing that in MongoDB */
  dest: 'avatars',
  limits:{
    fileSize: 1000000
  },
  fileFilter(req, file, cb) {
    if(!file.originalname.match(/\.(jpg|jpeg|png)/)){
      return cb(new Error('Please Upload Image'));
    }
    cb(null, true);
  }
});

userRouter.post('/users/me/avatar', auth, upload.single('avatar'), async (req, res) => {
 
  /** sharp node package is used to resize the picture and store it like in buffer format */
  const SharpBuffer = await sharp(req.file.buffer).png().resize({ width: 250, height: 250}).toBuffer();

  /** alternatively we can store the image in buffer format without resizing */
  // req.user.avatar = req.file.buffer;
  
  req.user.avatar = SharpBuffer;
  await req.user.save();
  res.status(200).send(req.user);
}, (error, req, res, next) => {
  res.status(400).send({error: error.message});
});

userRouter.delete('/users/me/avatar', auth, async(req, res) => {
  try {
    req.user.avatar = undefined;
    await req.user.save();
    res.status(200).send(req.user);
  } catch (e) {
    res.status(500).send({error: 'Unable to delete the avatar', details: e.message});
  }
})

userRouter.get('/users/me/avatar', auth, (req, res) => {
  try {

    if(!req.user.avatar){
      res.status(404).send('Avatar is not uploaded for this user');
    }
    res.set('Content-Type', 'image/png');
    res.send(req.user.avatar);
  } catch(e) {
    res.status(500).send({error:"Unable to get the avatar", details: e.message});
  }
})

userRouter.get('/users/:id/avatar', async (req, res) => {
    try {
      const user = await User.findById(req.params.id)
      if(!user || !user.avatar) {
        res.status(404).send('Avatar is not found');
      }
   
    res.set('Content-Type', 'image/png');
    res.send(user.avatar);
  } catch(e) {
    res.status(500).send({error:"Unable to get the avatar", details: e.message});
  }
})

module.exports = userRouter;