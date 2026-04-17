import { User } from '../models/User.ts';

export const getUserProfile = async (req: any, res: any) => {
  try {
    let user = await User.findOne();
    if (!user) {
      // Create a default user if none exists
      user = new User({
        name: 'Prajwal Khot',
        email: 'khotprajwal68@gmail.com',
        profilePic: 'https://picsum.photos/seed/prajwal/200/200'
      });
      await user.save();
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
};

export const updateUserProfile = async (req: any, res: any) => {
  try {
    const { name, email, profilePic } = req.body;
    let user = await User.findOne();
    if (user) {
      user.name = name || user.name;
      user.email = email || user.email;
      user.profilePic = profilePic || user.profilePic;
      user.updatedAt = new Date();
      await user.save();
    } else {
      user = new User({ name, email, profilePic });
      await user.save();
    }
    res.json(user);
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
};
