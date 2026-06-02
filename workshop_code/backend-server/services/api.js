const axios = require('axios');

const api = axios.create({
    baseURL: process.env.API_URL || 'http://localhost:5000/api',
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

module.exports = api;
