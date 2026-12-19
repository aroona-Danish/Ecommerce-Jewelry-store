import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    to: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['verification', 'order_confirmation', 'order_status'],
      required: true
    },
    status: {
      type: String,
      enum: ['sent', 'preview', 'failed'],
      default: 'sent'
    },
    messageId: { type: String, default: '' },
    previewUrl: { type: String, default: '' },
    errorMessage: { type: String, default: '' },
    html: { type: String, required: true },
    relatedOrder: { type: String, default: '' }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

export const EmailLog = mongoose.model('EmailLog', emailLogSchema);
