const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const documentRoutes = require("./routes/documentRoutes");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: "securedocs_session_secret_change_me",
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      maxAge: 30 * 60 * 1000
    }
  })
);

app.use("/", authRoutes);
app.use("/documents", documentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`SecureDocs server running on port ${PORT}`);
});
