const express = require('express');
const router = express.Router();
const postChikxData = require('../controllers/chikxController');
const adminFoodController = require('../controllers/adminFoodController');
const profileController = require('../controllers/profileController');

router.post('/register', postChikxData.register);
router.get('/validate-user', postChikxData.validateLogin);
router.post('/adminAddFood', adminFoodController.adminAddFood);
router.get('/adminGetFood', adminFoodController.getFoodItems);
router.get('/profile/:userId', profileController.getProfile);
router.put('/profile/:userId', profileController.updateProfile);

module.exports = router;