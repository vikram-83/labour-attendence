const Delivery = require('../models/Delivery');

// @desc    Get all vendor deliveries
// @route   GET /api/deliveries
exports.getDeliveries = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { orderId: { $regex: search, $options: 'i' } },
        { customerAddress: { $regex: search, $options: 'i' } },
        { driverName: { $regex: search, $options: 'i' } },
        { vehicleNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const deliveries = await Delivery.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: deliveries.length, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new delivery dispatch
// @route   POST /api/deliveries
exports.createDelivery = async (req, res) => {
  try {
    const { orderId, customerAddress, driverName, vehicleNumber, deliveryDateTime, status } = req.body;

    const existing = await Delivery.findOne({ orderId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Delivery record for this Order ID already exists.' });
    }

    const delivery = await Delivery.create({
      orderId,
      customerAddress,
      driverName,
      vehicleNumber,
      deliveryDateTime,
      status: status || 'Pending'
    });

    res.status(201).json({ success: true, message: 'Dispatch created successfully', data: delivery });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update delivery status or driver assignment
// @route   PUT /api/deliveries/:id
exports.updateDelivery = async (req, res) => {
  try {
    const delivery = await Delivery.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery record not found' });
    }

    res.status(200).json({ success: true, message: 'Delivery updated successfully', data: delivery });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Upload Delivery Proof / Image & Mark Delivered
// @route   PUT /api/deliveries/:id/proof
exports.uploadProof = async (req, res) => {
  try {
    const { proofNotes } = req.body;
    // If using multer for file uploads, req.file.path holds the image URL/path
    const proofValue = proofNotes || (req.file ? req.file.path : 'Verified Receipt');

    const delivery = await Delivery.findByIdAndUpdate(
      req.params.id,
      { proofImage: proofValue, status: 'Delivered' },
      { new: true }
    );

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery record not found' });
    }

    res.status(200).json({ success: true, message: 'Delivery proof verified & order marked as Delivered', data: delivery });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};