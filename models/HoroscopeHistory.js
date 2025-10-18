import mongoose from 'mongoose';

const horoscopeHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: Date, required: true, index: true },
    zodiacSign: { type: String, required: true },
    horoscope: { type: String, required: true },
  },
  { timestamps: true }
);

horoscopeHistorySchema.index({ userId: 1, date: -1 });

export default mongoose.model('HoroscopeHistory', horoscopeHistorySchema);
