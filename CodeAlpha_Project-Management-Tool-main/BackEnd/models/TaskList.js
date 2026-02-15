const mongoose = require('mongoose');

const taskListSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    default: 'New List'
  },
  description: {
    type: String,
    default: ''
  },
  board: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board',
    required: true
  },
  listType: {
    type: String,
    enum: ['todo', 'in-progress', 'review', 'completed', 'custom'],
    default: 'todo'
  },
  position: {
    type: Number,
    default: 0
  },
  tasks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }]
}, {
  timestamps: true
});

taskListSchema.pre('findOneAndDelete', async function() {
  const filter = this.getFilter();
  const listId = filter._id;

  console.log("Middleware triggered. List ID:", listId);

  if (!listId) return;

  // Delete all tasks belonging to this list
  const result = await mongoose.model('Task').deleteMany({ list: listId });
  console.log("Tasks deleted count:", result.deletedCount);
});



module.exports = mongoose.model('TaskList', taskListSchema);
