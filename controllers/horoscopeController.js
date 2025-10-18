import User from '../models/User.js';
import HoroscopeHistory from '../models/HoroscopeHistory.js';
import { horoscopes } from '../utils/mockHoroscopes.js';

export const getToday = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const sign = user.zodiacSign;
    const today = new Date();
    const dateOnly = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

    const horoscope = horoscopes[sign] || 'Have a wonderful day!';

    // Bonus: store history
    await HoroscopeHistory.findOneAndUpdate(
      { userId: user._id, date: dateOnly },
      { $set: { zodiacSign: sign, horoscope } },
      { upsert: true, new: true }
    );

    return res.json({ date: dateOnly.toISOString().slice(0, 10), zodiacSign: sign, horoscope });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await HoroscopeHistory.find({ userId })
      .sort({ date: -1 })
      .limit(7)
      .lean();
    return res.json(history);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};
