import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  replies: [
    {
      sender: { type: String, enum: ['customer', 'admin'], default: 'customer' },
      message: { type: String, required: true },
      date: { type: String, default: () => new Date().toLocaleString() }
    }
  ],
  date: { type: String, default: () => new Date().toLocaleString() }
});

const Message = mongoose.model('Message', messageSchema);
export default Message;