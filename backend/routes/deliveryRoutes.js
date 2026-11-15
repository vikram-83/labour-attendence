const express = require('express');
const router = express.Router();
const { 
  getDeliveries, 
  createDelivery, 
  updateDelivery, 
  uploadProof 
} = require('../controllers/deliveryController');

router.route('/')
  .get(getDeliveries)
  .post(createDelivery);

router.route('/:id')
  .put(updateDelivery);

router.route('/:id/proof')
  .put(uploadProof);

module.exports = router;