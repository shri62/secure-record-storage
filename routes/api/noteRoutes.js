const router = require('express').Router();
const { Note } = require('../../models');
const { authMiddleware } = require('../../utils/auth');

// Apply authMiddleware to all routes in this file
// (only logged-in users can use these routes)
router.use(authMiddleware);

// GET /api/notes - Get all notes for the logged-in user
router.get('/', async (req, res) => {
  try {
    // Only find notes owned by the logged-in user
    const notes = await Note.find({ user: req.user._id });
    res.json(notes);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET /api/notes/:id - Get one note (optional, owner only)
router.get('/:id', async (req, res) => {
  try {
    // Find the note by its id
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }

    // Check if the logged-in user owns this note
    if (note.user.toString() !== req.user._id) {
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
      user: req.user._id, // save the logged-in user as the owner
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json(err);
  }
});

// PUT /api/notes/:id - Update a note (owner only)
router.put('/:id', async (req, res) => {
  try {
    // 1. Find the note first
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }

    // 2. Not the owner -> 403 Forbidden
    if (note.user.toString() !== req.user._id) {
      return res.status(403).json({ message: 'User is not authorized to update this note.' });
    }

    // 3. Owner -> update the note (owner stays the same)
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { ...req.body, user: req.user._id },
      { new: true }
    );
    res.json(updatedNote);
  } catch (err) {
    res.status(500).json(err);
  }
});

// DELETE /api/notes/:id - Delete a note (owner only)
router.delete('/:id', async (req, res) => {
  try {
    // 1. Find the note first
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'No note found with this id!' });
    }

    // 2. Not the owner -> 403 Forbidden
    if (note.user.toString() !== req.user._id) {
      return res.status(403).json({ message: 'User is not authorized to delete this note.' });
    }

    // 3. Owner -> delete the note
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted!' });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
