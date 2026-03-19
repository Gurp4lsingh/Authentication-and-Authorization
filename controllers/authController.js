const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");

const userModel = require("../models/userModel");

async function register(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  if (userModel.usernameExists(username)) {
    return res.status(409).json({ message: "Username already exists" });
  }
  if (userModel.emailExists(email)) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    userId: uuidv4(),
    username,
    email,
    hashedPassword,
    creationDate: new Date().toISOString()
  };

  userModel.createUser(newUser);

  return res.status(201).json({
    message: "Registration successful",
    user: {
      userId: newUser.userId,
      username: newUser.username,
      email: newUser.email,
      creationDate: newUser.creationDate
    }
  });
}

async function login(req, res) {
  const { identifier, username, email, password } = req.body;
  const loginIdentifier = identifier || username || email;

  if (!loginIdentifier || !password) {
    return res
      .status(400)
      .json({ message: "Username or email and password are required" });
  }

  const user = userModel.findByUsernameOrEmail(loginIdentifier);
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const match = await bcrypt.compare(password, user.hashedPassword);
  if (!match) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  req.session.userId = user.userId;
  req.session.loginTimestamp = new Date().toISOString();

  return res.json({
    message: "Login successful",
    user: {
      userId: user.userId,
      username: user.username,
      email: user.email
    }
  });
}

function logout(req, res) {
  if (!req.session) {
    return res.json({ message: "Logout successful" });
  }
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Failed to logout" });
    }
    res.clearCookie("connect.sid");
    return res.json({ message: "Logout successful" });
  });
}

function profile(req, res) {
  const user = userModel.findById(req.session.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.json({
    userId: user.userId,
    username: user.username,
    email: user.email,
    creationDate: user.creationDate,
    loginTimestamp: req.session.loginTimestamp
  });
}

module.exports = {
  register,
  login,
  logout,
  profile
};
