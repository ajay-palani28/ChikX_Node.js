const User = require('../model/userModel');

exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.userId || req.query.userId || req.body.userId;

    if (!userId) {
      return res.status(400).json({
        status: false,
        message: 'User ID is required'
      });
    }

    const user = await User.findById(userId).select('fullName email phone profileImage');

    if (!user) {
      return res.status(404).json({
        status: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: true,
      message: 'Profile fetched successfully',
      data: {
        id: user._id,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage || null
      }
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while fetching the profile',
      error: error.message
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.params.userId || req.query.userId || req.body.userId;

    if (!userId) {
      return res.status(400).json({
        status: false,
        message: 'User ID is required'
      });
    }

    const { fullName, name, email, phone, profileImage, profilePic } = req.body;
    const updates = {};

    const normalizedName = (fullName || name || '').toString().trim();
    if (normalizedName) {
      updates.fullName = normalizedName;
    }

    if (email !== undefined && email !== null) {
      const normalizedEmail = String(email).trim().toLowerCase();

      if (!normalizedEmail) {
        return res.status(400).json({
          status: false,
          message: 'Email cannot be empty'
        });
      }

      const existingUser = await User.findOne({ email: normalizedEmail, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({
          status: false,
          message: 'Email already exists'
        });
      }

      updates.email = normalizedEmail;
    }

    if (phone !== undefined && phone !== null) {
      const normalizedPhone = String(phone).trim();

      if (!normalizedPhone) {
        return res.status(400).json({
          status: false,
          message: 'Phone number cannot be empty'
        });
      }

      updates.phone = normalizedPhone;
    }

    const normalizedProfileImage = (profileImage || profilePic || '').toString().trim();
    if (normalizedProfileImage) {
      updates.profileImage = normalizedProfileImage;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        status: false,
        message: 'No fields were provided to update'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    ).select('fullName email phone profileImage');

    if (!updatedUser) {
      return res.status(404).json({
        status: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedUser._id,
        name: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        profileImage: updatedUser.profileImage || null
      }
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while updating the profile',
      error: error.message
    });
  }
};
