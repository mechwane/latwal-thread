const Contact = require('../models/Contact');
const nodemailer = require('nodemailer');
const asyncHandler = require('express-async-handler');

// @desc    Create new contact message
// @route   POST /api/v1/contact
// @access  Public
exports.createContact = asyncHandler(async (req, res, next) => {
  const { name, email, phone, service, message } = req.body;

  const contact = await Contact.create({
    name,
    email,
    phone,
    service,
    message
  });

  // Send email notification
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  const mailOptions = {
    from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
    to: process.env.ADMIN_EMAIL,
    subject: 'New Contact Message',
    html: `
      <h2>New Contact Message Received</h2>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
      <p><strong>Service:</strong> ${service || 'Not specified'}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
      <hr>
      <p>This message was sent from the contact form on Latwal Threads website.</p>
    `
  };

  await transporter.sendMail(mailOptions);

  // Send confirmation email to user
  const userMailOptions = {
    from: `"Latwal Threads" <${process.env.EMAIL_USERNAME}>`,
    to: email,
    subject: 'Thank you for contacting Latwal Threads',
    html: `
      <h2>Thank you for your message, ${name}!</h2>
      <p>We have received your message and will get back to you as soon as possible.</p>
      <p>Here's a copy of your message:</p>
      <blockquote>${message}</blockquote>
      <hr>
      <p>Best regards,</p>
      <p>The Latwal Threads Team</p>
    `
  };

  await transporter.sendMail(userMailOptions);

  res.status(201).json({
    success: true,
    data: contact,
    message: 'Message sent successfully!'
  });
});

// @desc    Get all contact messages (Admin)
// @route   GET /api/v1/contact
// @access  Private/Admin
exports.getContacts = asyncHandler(async (req, res, next) => {
  const contacts = await Contact.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: contacts.length,
    data: contacts
  });
});