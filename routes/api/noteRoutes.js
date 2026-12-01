const router = require('express').Router();
const { Note } = require('../../models');
const { authMiddleware } = require('../../utils/auth');

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

const isOwner = (note, req) => note.user.toString() === String(req.user._id);

// GET /api/notes - Get all notes for the logged-in user
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id });
    res.json(notes);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET /api/notes/:id - Get a single note (owner only)
router.get('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }
    if (!isOwner(note, req)) {
      return res.status(403).json({ message: 'User is not authorized to view this note.' });
    }
    res.json(note);
  } catch (err) {
    res.status(500).json(err);
  }
});

// POST /api/notes - Create a new note
router.post('/', async (req, res) => {
  try {
    const note = await Note.create({
      ...req.body,
      user: req.user._id, // always the logged-in user, overrides any body value
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json(err);
  }
});

// PUT /api/notes/:id - Update a note (owner only)
router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }
    if (!isOwner(note, req)) {
      return res.status(403).json({ message: 'User is not authorized to update this note.' });
    }

    // Never allow ownership to be changed through the request body
    const { user, _id, ...updates } = req.body;
    note.set(updates);
    await note.save();
    res.json(note);
  } catch (err) {
    res.status(500).json(err);
  }
});

// DELETE /api/notes/:id - Delete a note (owner only)
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }
    if (!isOwner(note, req)) {
      return res.status(403).json({ message: 'User is not authorized to delete this note.' });
    }

    await note.deleteOne();
    res.json({ message: 'Note deleted!' });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
