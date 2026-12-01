const { Schema, model } = require('mongoose');

// Note schema
const noteSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // NEW: the owner of the note (the user who created it)
  user: {
    type: Schema.Types.ObjectId, // stores a user's _id
    ref: 'User',                 // links to the User model
    required: true,              // every note must have an owner
  },
});

const Note = model('Note', noteSchema);

module.exports = Note;
