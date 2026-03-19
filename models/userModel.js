const fs = require("fs");
const path = require("path");

const usersPath = path.join(__dirname, "..", "data", "users.json");

function readUsers() {
  const raw = fs.readFileSync(usersPath, "utf-8");
  return JSON.parse(raw);
}

function writeUsers(users) {
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
}

function findByUsernameOrEmail(identifier) {
  const users = readUsers();
  return users.find(
    (u) =>
      u.username.toLowerCase() === identifier.toLowerCase() ||
      u.email.toLowerCase() === identifier.toLowerCase()
  );
}

function findById(userId) {
  const users = readUsers();
  return users.find((u) => u.userId === userId);
}

function usernameExists(username) {
  const users = readUsers();
  return users.some((u) => u.username.toLowerCase() === username.toLowerCase());
}

function emailExists(email) {
  const users = readUsers();
  return users.some((u) => u.email.toLowerCase() === email.toLowerCase());
}

function createUser(user) {
  const users = readUsers();
  users.push(user);
  writeUsers(users);
  return user;
}

module.exports = {
  readUsers,
  writeUsers,
  findByUsernameOrEmail,
  findById,
  usernameExists,
  emailExists,
  createUser
};
