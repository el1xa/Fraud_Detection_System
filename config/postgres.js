// loads pg (PostgreSQL package for Node.js), allowing JS to communicate with PostgreSQL database
// {Pool}: pg package contains multiple things, we are extracting only the Pool object
// This is called destructuring
const {Pool} = require('pg');

// Create a new PostgreSQL connection pool
// A pool keeps several connections ready so when the app needs the database it run trhough much faster
const pool = new  Pool({
	host: process.env.PG_HOST,
	port: process.env.PG_PORT,
	user: process.env.PG_USER,
	password: process.env.PG_PASSWORD,
	database: process.env.PG_DATABASE
});

// pool attempts to establish a connection with PostgreSQL
// pool.connect() returns a Promise. Promise represents something that will finish later. 
// Because data is not available immediately. promise says: "I'll tell you later whether I succeeded or failed" (Pending, Fulfilled, Rejected)
const promise1 = pool.connect();

// .then() runs when promise1 succeeds. Successful connection to PostgreSQL.
// (client): When a connection succeeds, the pool passes the client to .then() as an argument
// .release() is important. We are borrowing a connection, we need to release to send teh connection back to the pool after the test so it's available for future requests.
const promise2 = promise1.then((client) => {
		console.log('PostgreSQL connected');
		client.release();
});

// .catch() runs when promise1 fails
const promise3 = promise2.catch(err => {
		console.error('PostgreSQL connection error: ', err);
});

// How Node.js shares code between files
module.exports = pool
