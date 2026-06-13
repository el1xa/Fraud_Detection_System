const mongoose = require('mongoose')

// Attempts to establish connection with MongoDB
// .connect() returns a promise.
promise1 = mongoose.connect(process.env.MONGO_URI)

// If successful connection:
promise2 = promise1.then(() => {
		console.log('MongoDB connected');
});

// If failed to connnect to MongoDB
promise3 = promise2.catch(err => {
		console.error('MongoDB connection error: ', err)
});

// How Node.js shares code between files
module.exports = mongoose
