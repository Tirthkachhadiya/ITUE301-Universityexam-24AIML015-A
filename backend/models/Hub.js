import mongoose from 'mongoose';

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'Hub',
    timestamps: true,
  }
);

const Hub = mongoose.model('Hub', hubSchema, 'Hub');

export default Hub;
