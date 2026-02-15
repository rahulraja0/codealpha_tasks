const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  boards: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board'
  }],
  settings: {
    color: { 
      type: String, 
      default: '#0079BF' 
    },
    visibility: { 
      type: String, 
      enum: ['private', 'team', 'public'], 
      default: 'private' 
    }
  }
}, {
  timestamps: true
});

projectSchema.pre('save', function(next) {

  if (this.isNew && this.owner) {
    const ownerId = this.owner.toString();
    const memberIds = this.members.map(member => member.toString());
    if (!memberIds.includes(ownerId)) {
      this.members.push(this.owner);
    }
  }
  if (next && typeof next === 'function') {
    next();
  }
});

projectSchema.pre('findOneAndDelete', async function () {
    const projectId = this.getQuery()._id;
    await mongoose.model('Board').deleteMany({ project: projectId });
});

projectSchema.pre('deleteOne', async function(next) {
    const projectId = this.getQuery()._id;
    
    try {
        await mongoose.model('Board').deleteMany({ project: projectId });
        next();
    } catch (error) {
        next(error);
    }
});

module.exports = mongoose.model('Project', projectSchema);