const express = require('express');
const { createBooking, getBookings, updateBooking } = require('../controllers/bookingController');

const router = express.Router();

router.route('/')
    .post(createBooking)
    .get(getBookings); // Temporarily remove admin protection

router.route('/:id')
    .put(updateBooking); // Temporarily remove admin protection

module.exports = router;