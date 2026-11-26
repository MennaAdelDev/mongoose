import bcrypt from "bcryptjs";
import CryptoJS from "crypto-js";
import User from "../../DB/models/user.model.js";

const secretKey = process.env.ENCRYPTION_KEY || "sticky-notes-secret";

export const signup = async (req, res) => {
  const { name, email, password, phone, age } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "Email already exists." });
  }

  await User.create({
    name,
    email,
    password: bcrypt.hashSync(password, 10),
    phone: CryptoJS.AES.encrypt(phone, secretKey).toString(),
    age,
  });

  res.status(201).json({ message: "User added successfully." });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.status(200).json({ message: "Login successful", userId: user._id });
};

export const updateUser = async (req, res) => {
  const id = req.params.id || req.query.id;
  const { name, email, age, phone } = req.body;

  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(409).json({ message: "Email already exists." });
    }
  }

  const data = {};
  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email;
  if (age !== undefined) data.age = age;
  if (phone !== undefined) {
    data.phone = CryptoJS.AES.encrypt(phone, secretKey).toString();
  }

  await User.findByIdAndUpdate(id, data, { runValidators: true });

  res.status(200).json({ message: "User updated" });
};

export const deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.query.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json({ message: "User deleted" });
};

export const getUser = async (req, res) => {
  const user = await User.findById(req.query.id).select("-__v");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(200).json(user);
};
