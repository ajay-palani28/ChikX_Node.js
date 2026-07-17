const User = require('../model/userModel');

exports.register = async (req, res) => {
  console.log('Create account request received:', req.body);

  const { fullName, name, dob, phone, email, password, confirmPassword, cpassword, confirm_password } = req.body;
  const userFullName = fullName || name;
  const userConfirmPassword = confirmPassword || cpassword || confirm_password;

  if (!userFullName || !dob || !phone || !email || !password || !userConfirmPassword) {
    return res.status(400).json({
      status: false,
      message: 'All fields are required'
    });
  }

  if (password !== userConfirmPassword) {
    return res.status(400).json({
      status: false,
      message: 'Passwords do not match'
    });
  }

  const parsedDob = new Date(dob);
  if (Number.isNaN(parsedDob.getTime())) {
    return res.status(400).json({
      status: false,
      message: 'Invalid date of birth'
    });
  }

  if (typeof phone !== 'string' || phone.trim().length < 10) {
    return res.status(400).json({
      status: false,
      message: 'Phone number must be at least 10 characters'
    });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  try {
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        status: false,
        message: 'Email already exists'
      });
    }

    const newUser = new User({
      fullName: userFullName.trim(),
      dob: parsedDob,
      phone: phone.trim(),
      email: normalizedEmail,
      password
    });

    await newUser.save();

    return res.status(201).json({
      status: true,
      message: 'Account created successfully',
      data: {
        id: newUser._id,
        fullName: newUser.fullName,
        dob: newUser.dob,
        phone: newUser.phone,
        email: newUser.email,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while creating the account',
      error: error.message
    });
  }
};

exports.validateLogin = async (req, res) => {
  const { email, phone, password } = req.body;
  const queryEmail = req.query.email || email;
  const queryPhone = req.query.phone || phone;
  const queryPassword = req.query.password || password;
  const loginEmail = queryEmail ? String(queryEmail).trim() : '';
  const loginPhone = queryPhone ? String(queryPhone).trim() : '';
  const loginPassword = queryPassword ? String(queryPassword).trim() : '';

  if (!loginPassword) {
    return res.status(400).json({
      status: false,
      message: 'Password is required'
    });
  }

  if (!loginEmail && !loginPhone) {
    return res.status(400).json({
      status: false, 
      message: 'Email or phone is required'
    });
  }

  if (loginEmail && typeof loginEmail !== 'string') {
    return res.status(400).json({
      status: false,
      message: 'Email must be a valid string'
    });
  } 

  if (loginPhone && typeof loginPhone !== 'string') {
    return res.status(400).json({
      status: false,
      message: 'Phone must be a valid string'
    });
  }

  try {
    const query = loginEmail
      ? { email: loginEmail.toLowerCase() }
      : { phone: loginPhone };

    const user = await User.findOne(query);

    if (!user) {
      return res.status(404).json({
        status: false,
        message: 'Email or phone does not exist',
        data: {
          isEmail: Boolean(loginEmail),
          emailId: loginEmail || null,
          phone: loginPhone || null,
          password: null,
          validated: false
        }
      });
    }

    if (user.password !== loginPassword) {
      return res.status(401).json({
        status: false,
        message: 'Password does not match',
        data: {
          isEmail: Boolean(loginEmail),
          emailId: user.email || null,
          phone: user.phone || null,
          password: null,
          validated: false
        }
      });
    }

    return res.status(200).json({
      status: true,
      message: 'Validation successful',
      data: {
        isEmail: Boolean(loginEmail),
        emailId: user.email || null,
        phone: user.phone || null,
        password: loginPassword,
        validated: true
      } 
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Something went wrong while validating the user',
      error: error.message
    });
  }
};