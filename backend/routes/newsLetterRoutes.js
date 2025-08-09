const express = require('express');
const { subscribe, unsubscribe, getSubscribers } = require('../controllers/newsletterController');

const router = express.Router();

router.route('/')
    .post(subscribe)
    .get(getSubscribers); // Temporarily remove admin protection

router.route('/unsubscribe')
    .post(unsubscribe);

module.exports = router;