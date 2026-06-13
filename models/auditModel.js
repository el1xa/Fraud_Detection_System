// imports Mongoose library
const mongoose = require('mongoose');

// Schema: This defines what a security event document looks like (blueprint)
const securityEventSchema = new mongoose.Schema({
	
	// Who is involved
	user_id: {type: String, default: null }, // null if unknown (e.g. failed login attempt)
	username: {type: String, default: null }, // for quick reading without joins

	// What happened (cannot be empty)
	// enum resticts allowed values for data integrity protection
	event_type: {
		type: String, 
		required: true, 
		enum: [
			'login_success',
			'login_failed',
			'logout',
			'register',
			'account_locked',
			'permission_denied',
			'session_revoked'
		]
	},

	// WHERE
	ip_address: { type: String, default: null },
	user_agent: { type: String, default: null },

	// EXTRA INFO (Because every event is different
	// can store any type of data (e.g object, strong, array, anything
	metadata: {type: mongoose.Schema.Types.Mixed, default: {} },
	
	// OUTCOME
	success: { type: Boolean, required: true },

	// WHEN
	// Date.now: function reference (runs when saving) vs Date.now(): runs immediately when code loads
	timestamp: { type: Date, default: Date.now }
});

// Indexes for faster querying
securityEventSchema.index({timestamp: -1}); // -1 sorts the events by newest first
securityEventSchema.index({user_id: 1}); // shows all events for a user in ascending user_id
securityEventSchema.index({event_type:1}); //  store event_type in ascendng order 
securityEventSchema.index({ip_address:1}); // 

// Turns schema into a usable MongoDB model (so that we can do SecurityEvent.find() and so on)
// Schema: Blueprint, Model: actual tool to interact with DB
const SecurityEvent = mongoose.model('SecurityEvent', securityEventSchema);

// Logging function
async function logEvent(eventData) {
	// Successful logging of event
	 try {
		// const event ... : Mongoose checks if data valid, not saved to database yet (just in memory), await ensures it is saved.
		const event = new SecurityEvent(eventData); // takes eventData (plain JS object), coverts to Mongoose document, applied schema rules
		await event.save();  // MongoDB received doc, writes it into collection, assigns _id automatically, confirms write is complete
		console.log(`[SIEM] ${eventData.event_type} logged`);
	// Failed logging of event 
	} catch (err) {
		console.error('[SIEM] Failed to log event: ', err);
	}
}

// Node.js module system, makes these fuctions/classes available to other files
module.exports = { logEvent, SecurityEvent };
