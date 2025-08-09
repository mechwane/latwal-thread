const Subscriber = require('../models/Subscriber');
const nodemailer = require('nodemailer');
const asyncHandler = require('express-async-handler');

// @desc    Subscribe to newsletter
// @route   POST /api/v1/newsletter
// @access  Public
exports.subscribe = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  // Check if already subscribed
  const existingSubscriber = await Subscriber.findOne({ email });

  if (existingSubscriber) {
    return res.status(400).json({
      success: false,
      message: 'This email is already subscribed'
    });
  }

  const subscriber = await Subscriber.create({ email });

  // Send welcome email
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  const mailOptions = {
    from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: 'Welcome to Latwal Threads Newsletter',
    html: `
      <h2>Thank you for subscribing!</h2>
      <p>You've successfully subscribed to the Latwal Threads newsletter.</p>
      <p>You'll be the first to know about our latest collections, exclusive offers, and fashion tips.</p>
      <hr>
      <p>If you didn't request this subscription, please ignore this email.</p>
      <p>Best regards,</p>
      <p>The Latwal Threads Team</p>
    `
  };

  await transporter.sendMail(mailOptions);

  res.status(201).json({
    success: true,
    data: subscriber,
    message: 'Subscribed successfully!'
  });
});

// @desc    Unsubscribe from newsletter
// @route   POST /api/v1/newsletter/unsubscribe
// @access  Public
exports.unsubscribe = asyncHandler(async (req, res, next) => {
  const { email } = req.body;

  const subscriber = await Subscriber.findOneAndUpdate(
    { email },
    { isActive: false },
    { new: true }
  );

  if (!subscriber) {
    return res.status(404).json({
      success: false,
      message: 'Email not found in our subscribers list'
    });
  }

  res.status(200).json({
    success: true,
    message: 'You have been unsubscribed from our newsletter'
  });
});

// @desc    Get all subscribers (Admin)
// @route   GET /api/v1/newsletter
// @access  Private/Admin
exports.getSubscribers = asyncHandler(async (req, res, next) => {
  const subscribers = await Subscriber.find({ isActive: true }).sort({ subscribedAt: -1 });

  res.status(200).json({
    success: true,
    count: subscribers.length,
    data: subscribers
  });
});