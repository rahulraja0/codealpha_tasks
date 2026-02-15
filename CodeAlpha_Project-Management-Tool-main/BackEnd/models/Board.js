const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    default: 'New Board'
  },
  description: {
    type: String,
    default: ''
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  position: {
    type: Number,
    default: 0
  },
  settings: {
    type: Object,
    default: {}
  }
}, {
  timestamps: true
});

boardSchema.pre('findOneAndDelete', async function () {
    const boardId = this.getQuery()._id;
    await mongoose.model('TaskList').deleteMany({ board: boardId });
});

module.exports = mongoose.model('Board', boardSchema);