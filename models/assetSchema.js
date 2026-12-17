const mongoose = require('mongoose');

const assetSchema = new mongoose.Schema(
  {
    assetTag: { type: String, required: [true, 'Asset tag is required'], unique: true, trim: true, uppercase: true, maxlength: 30 },
    name: { type: String, required: [true, 'Asset name is required'], trim: true, minlength: 2, maxlength: 100 },
    category: { type: String, required: [true, 'Category is required'], enum: ['Laptop', 'Desktop', 'Mobile', 'Monitor', 'Peripheral', 'Network', 'Other'] },
    serialNumber: { type: String, trim: true, maxlength: 80 },
    status: { type: String, enum: ['Available', 'Assigned', 'Maintenance', 'Retired'], default: 'Available' },
    assignedTo: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
      required: [function requiredWhenAssigned() { return this.status === 'Assigned'; }, 'Assignee is required when an asset is assigned']
    },
    department: { type: String, trim: true, maxlength: 80, default: '' },
    purchaseDate: { type: Date },
    warrantyExpiry: { type: Date },
    notes: { type: String, trim: true, maxlength: 500, default: '' }
  },
  { timestamps: true, versionKey: false }
);

assetSchema.pre('validate', function () {
  if (this.status !== 'Assigned') {
    this.assignedTo = '';
  }
});

module.exports = mongoose.model('Asset', assetSchema);
