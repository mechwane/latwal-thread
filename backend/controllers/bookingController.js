const Booking = require('../models/Booking');
const nodemailer = require('nodemailer');
const asyncHandler = require('express-async-handler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create new booking
// @route   POST /api/v1/bookings
// @access  Public
exports.createBooking = asyncHandler(async (req, res, next) => {
  try {
    const { name, email, phone, service, date, message } = req.body;

    // Validate required fields
    if (!name || !email || !service || !date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, email, service, and date are required'
      });
    }

    const booking = await Booking.create({
      name,
      email,
      phone,
      service,
      date,
      message
    });

    // Send email notification
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const serviceNames = {
      abaya: 'Abaya Wears',
      corporate: 'Corporate Wears',
      native: 'Native Dresses',
      bridal: 'Bridal Dresses',
      ijab: 'Ijab Styles',
      custom: 'Custom Services'
    };

    const mailOptions = {
      from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
      to: process.env.ADMIN_EMAIL,
      subject: 'New Booking Request',
      html: `
        <h2>New Booking Request Received</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Service:</strong> ${serviceNames[service] || service}</p>
        <p><strong>Preferred Date:</strong> ${new Date(date).toLocaleDateString()}</p>
        <p><strong>Message:</strong></p>
        <p>${message || 'No additional message'}</p>
        <hr>
        <p>This booking was made through the Latwal Threads website.</p>
      `
    };

    await transporter.sendMail(mailOptions);

    // Send confirmation email to user
    const userMailOptions = {
      from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
      to: email,
      subject: 'Your Booking Request with Latwal Threads',
      html: `
        <h2>Thank you for your booking request, ${name}!</h2>
        <p>We have received your request for <strong>${serviceNames[service] || service}</strong> and will contact you shortly to confirm your appointment.</p>
        <p><strong>Your preferred date:</strong> ${new Date(date).toLocaleDateString()}</p>
        <p><strong>Your message:</strong></p>
        <blockquote>${message || 'No additional message'}</blockquote>
        <hr>
        <p>If you need to make any changes, please contact us at ${process.env.CONTACT_PHONE} or reply to this email.</p>
        <p>Best regards,</p>
        <p>The Latwal Threads Team</p>
      `
    };

    await transporter.sendMail(userMailOptions);

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking request submitted successfully!'
    });

  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during booking creation'
    });
  }
});

// @desc    Get all bookings (Admin)
// @route   GET /api/v1/bookings
// @access  Private/Admin
exports.getBookings = asyncHandler(async (req, res, next) => {
  const bookings = await Booking.find().sort({ date: 1 });

  res.status(200).json({
    success: true,
    count: bookings.length,
    data: bookings
  });
});

// @desc    Update booking status (Admin)
// @route   PUT /api/v1/bookings/:id
// @access  Private/Admin
exports.updateBooking = asyncHandler(async (req, res, next) => {
  const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  if (!booking) {
    return res.status(404).json({
      success: false,
      message: `Booking not found with id of ${req.params.id}`
    });
  }

  // Send status update email to user
  if (req.body.status) {
    const transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    const serviceNames = {
      abaya: 'Abaya Wears',
      corporate: 'Corporate Wears',
      native: 'Native Dresses',
      bridal: 'Bridal Dresses',
      ijab: 'Ijab Styles',
      custom: 'Custom Services'
    };

    const statusMessages = {
      pending: 'is being processed',
      confirmed: 'has been confirmed',
      completed: 'has been completed',
      cancelled: 'has been cancelled'
    };

    const mailOptions = {
      from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
      to: booking.email,
      subject: `Your Booking ${booking.status}`,
      html: `
        <h2>Booking Status Update</h2>
        <p>Dear ${booking.name},</p>
        <p>Your booking for ${serviceNames[booking.service] || booking.service} ${statusMessages[booking.status]}.</p>
        ${booking.status === 'confirmed' ? 
          `<p><strong>Confirmed Date:</strong> ${new Date(booking.date).toLocaleDateString()}</p>` : ''}
        <hr>
        <p>If you have any questions, please contact us at ${process.env.CONTACT_PHONE}.</p>
        <p>Best regards,</p>
        <p>The Latwal Threads Team</p>
      `
    };

    await transporter.sendMail(mailOptions);
  }

  res.status(200).json({
    success: true,
    data: booking
  });
});