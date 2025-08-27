const {
  Category,
  Person,
  Expense,
} = require('../db/Models/clalculation-schema'); // adjust path

// --- CATEGORY CONTROLLERS ---

// Get all categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add a new category
exports.addCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name required' });

    const category = new Category({ name });
    await category.save();

    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- PERSON CONTROLLERS ---

// Get persons by category
exports.getPersonsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const persons = await Person.find({ category: categoryId });
    res.json(persons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add person to a category
exports.addPerson = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, amount, service, status, date } = req.body; // ✅ include date

    // Validation
    if (!name || amount == null || !service || !date) {
      return res
        .status(400)
        .json({ error: 'Name, amount, service, and date are required' });
    }

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) return res.status(404).json({ error: 'Category not found' });

    const person = new Person({
      name,
      amount,
      service,
      status: status || 'pending', // default if not given
      date,                        // ✅ now saving provided date
      category: categoryId,
    });

    await person.save();

    res.status(201).json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// --- EXPENSE CONTROLLERS ---

// Get expenses by person
exports.getExpensesByPerson = async (req, res) => {
  try {
    const { personId } = req.params;
    const expenses = await Expense.find({ person: personId });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add expense to person
exports.addExpense = async (req, res) => {
  try {
    const { personId } = req.params;
    const { description, amount, date } = req.body;

    if (!description || amount == null) {
      return res.status(400).json({ error: 'Description and amount required' });
    }

    // Check if person exists
    const person = await Person.findById(personId);
    if (!person) return res.status(404).json({ error: 'Person not found' });

    const expense = new Expense({
      person: personId,
      description,
      amount,
      date: date ? new Date(date) : new Date(),
    });
    await expense.save();

    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get categories with details
exports.getCategoriesWithDetails = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate('persons')
      .populate('expenses');

    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add expense to a category
exports.addExpenseToCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { description, amount, date } = req.body;

    if (!description || amount == null) {
      return res.status(400).json({ error: 'Description and amount required' });
    }

    const category = await Category.findById(categoryId);
    if (!category) return res.status(404).json({ error: 'Category not found' });

    const expense = new Expense({
      description,
      amount,
      date: date ? new Date(date) : new Date(),
      category: categoryId, // ✅ make sure your Expense schema has `category`
    });

    await expense.save();

    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Update (edit) person by ID
exports.updatePerson = async (req, res) => {
  try {
    const { personId } = req.params;
    const { name, amount, service, status } = req.body;

    // Find person
    const person = await Person.findById(personId);
    if (!person) return res.status(404).json({ error: 'Person not found' });

    // Update only fields provided
    if (name !== undefined) person.name = name;
    if (amount !== undefined) person.amount = amount;
    if (service !== undefined) person.service = service;
    if (status !== undefined) person.status = status; // must be 'pending' or 'paid'

    await person.save();

    res.json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Get single person by ID
exports.getPersonById = async (req, res) => {
  try {
    const { personId } = req.params;
    const person = await Person.findById(personId);

    if (!person) {
      return res.status(404).json({ error: 'Person not found' });
    }

    res.json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete person by ID
exports.deletePerson = async (req, res) => {
  try {
    const { personId } = req.params;

    // Find person
    const person = await Person.findById(personId);
    if (!person) return res.status(404).json({ error: "Person not found" });

    // Also delete expenses related to this person
    await Expense.deleteMany({ person: personId });

    await Person.findByIdAndDelete(personId);

    res.json({ message: "Person and related expenses deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// Delete expense by ID
exports.deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await Expense.findById(expenseId);
    if (!expense) return res.status(404).json({ error: "Expense not found" });

    await Expense.findByIdAndDelete(expenseId);

    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
