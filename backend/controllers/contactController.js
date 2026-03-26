const Contact = require('../models/Contact');

// @desc    Get contacts
// @route   GET /api/contacts
// @access  Private
const getContacts = async (req, res) => {
  try {
    const { search, favorites, sortBy } = req.query;

    let query = { userId: req.user._id };

    // Search by name or phone
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by favorites
    if (favorites === 'true') {
      query.isFavorite = true;
    }

    // Sorting
    let sortObj = {};
    if (sortBy === 'nameAsc') {
      sortObj = { name: 1 };
    } else if (sortBy === 'nameDesc') {
      sortObj = { name: -1 };
    } else {
      // Default to recently added
      sortObj = { createdAt: -1 };
    }

    const contacts = await Contact.find(query).sort(sortObj);
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create contact
// @route   POST /api/contacts
// @access  Private
const createContact = async (req, res) => {
  try {
    const { name, phone, isFavorite } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ message: 'Please add name and phone' });
    }

    const contact = await Contact.create({
      name,
      phone,
      isFavorite: isFavorite || false,
      userId: req.user.id,
    });

    res.status(201).json(contact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update contact
// @route   PUT /api/contacts/:id
// @access  Private
const updateContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    // Make sure the logged in user matches the contact user
    if (contact.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const updatedContact = await Contact.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedContact);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private
const deleteContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }

    // Make sure the logged in user matches the contact user
    if (contact.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await contact.deleteOne();

    res.json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
};
