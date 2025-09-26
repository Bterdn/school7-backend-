const express = require("express");
const bodyParser = require("body-parser");

const fs = require("fs").promises;
const { getStoredProducts, storeProducts } = require("./data/products");
const { getStoredUsers, storeUsers } = require("./data/users");
const { getStoredCollect, storeCollect } = require("./data/collect");

const app = express();

app.use(bodyParser.json());
// test commit, push

app.use((req, res, next) => {
  // Attach CORS headers
  // Required when using a detached backend (that runs on a different domain)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});

// -- Product service

app.get("/products", async (req, res) => {
  const storedProducts = await getStoredProducts();
  await new Promise((resolve, reject) => setTimeout(() => resolve(), 1500));
  res.json({ products: storedProducts });
});

app.get("/products/:id", async (req, res) => {
  const storedProducts = await getStoredProducts();
  const product = storedProducts.find(
    (product) => product.id === req.params.id
  );
  res.json({ product });
});

app.post("/products", async (req, res) => {
  const existingProducts = await getStoredProducts();
  const productData = req.body;
  const newProduct = {
    ...productData,
    id: Math.random().toString(),
  };
  const updatedProducts = [newProduct, ...existingProducts];
  await storeProducts(updatedProducts);
  res
    .status(201)
    .json({ message: "Stored new products.", products: newProduct });
});

// -- User service

app.get("/users", async (req, res) => {
  const storedUsers = await getStoredUsers();
  await new Promise((resolve, reject) => setTimeout(() => resolve(), 1500));
  res.json({ users: storedUsers });
});

// ----- 2
app.get("/users/:id", async (req, res) => {
  const storedUsers = await getStoredUsers();
  const user = storedUsers.find((user) => user.id === req.params.id);
  res.json({ user });
});

// ----- 3
app.post("/users", async (req, res) => {
  const existingUsers = await getStoredUsers();
  const userData = req.body;
  const newUser = {
    ...userData,
    id: Math.random().toString(),
  };
  const updatedUser = [newUser, ...existingUsers];
  await storeUsers(updatedUser);
  res.status(201).json({ message: "Stored new user.", users: newUser });
});

app.post("/user/auth", async (req, res) => {
  let userExist = false;
  const existingUsers = await getStoredUsers();

  userExist = existingUsers.some(
    (user) => user.email == req.body.email && user.password == req.body.password
  );
  console.log(req.params.email);
  console.log(req.params.password);

  if (userExist) {
    const user = existingUsers.find(
      (user) =>
        user.email == req.body.email && user.password == req.body.password
    );
    res.status(200).json({ message: "Valid user.", user: user });
  } else {
    res.status(404).json({ message: "User not found.", user: null });
  }
});

// Collect Api's

app.get("/collect", async (req, res) => {
  const storedCollect = await getStoredCollect();
  await new Promise((resolve, reject) => setTimeout(() => resolve(), 1500));
  res.json({ data: storedCollect });
});

app.get("/collect/:collectName", async (req, res) => {
  const collectName = req.params.collectName;
  const existingCollect = await getStoredCollect();

  if (!existingCollect[collectName]) {
    return res
      .status(404)
      .json({ message: `No collection found for "${collectName}"` });
  }

  res.json({ collectName, data: existingCollect[collectName] });
});

app.post("/collect", async (req, res) => {
  const collectName = req.body.collectName;
  const collectData = req.body.data || [];

  if (!collectName || !Array.isArray(collectData)) {
    return res.status(400).json({
      message:
        "Invalid request. collectName must be a string, and data must be an array.",
    });
  }

  const existingCollect = await getStoredCollect();

  if (!existingCollect[collectName]) {
    existingCollect[collectName] = [];
  }

  let newCollect = collectData.map((item) => ({
    ...item,
    id: Math.random().toString(),
  }));

  existingCollect[collectName] = [
    ...existingCollect[collectName],
    ...newCollect,
  ];

  await fs.writeFile("collect.json", JSON.stringify(existingCollect, null, 2));

  res.status(201).json({
    message: "Stored new products.",
    collect: existingCollect[collectName],
  });
});

app.put("/collect/:collectName/:id", async (req, res) => {
  const { collectName, id } = req.params;
  const updatedData = req.body;

  if (!updatedData || typeof updatedData !== "object") {
    return res
      .status(400)
      .json({ message: "Invalid request. Data must be an object." });
  }

  const existingCollect = await getStoredCollect();

  if (!existingCollect[collectName]) {
    return res
      .status(404)
      .json({ message: `Collection '${collectName}' not found.` });
  }

  let collection = existingCollect[collectName];
  const itemIndex = collection.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res
      .status(404)
      .json({ message: `Item with id '${id}' not found in '${collectName}'.` });
  }

  collection[itemIndex] = { ...collection[itemIndex], ...updatedData };

  await fs.writeFile("collect.json", JSON.stringify(existingCollect, null, 2));

  res.json({
    message: `Item '${id}' updated in '${collectName}'.`,
    updatedItem: collection[itemIndex],
  });
});

app.delete("/collect/:collectName/:id", async (req, res) => {
  const { collectName, id } = req.params;

  const existingCollect = await getStoredCollect();

  if (!existingCollect[collectName]) {
    return res
      .status(404)
      .json({ message: `Collection '${collectName}' not found.` });
  }

  let collection = existingCollect[collectName];
  const itemIndex = collection.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res
      .status(404)
      .json({ message: `Item with id '${id}' not found in '${collectName}'.` });
  }
  collection.splice(itemIndex, 1);
  if (collection.length === 0) {
    delete existingCollect[collectName];
  }
  await fs.writeFile("collect.json", JSON.stringify(existingCollect, null, 2));

  res.json({ message: `Item '${id}' deleted from '${collectName}'.` });
});

module.exports = app;

// Start the server

const express = require("express");
const cors = require("cors");

const apps = express();

// CORS тохиргоо
// "*" нь бүх frontend-д зөвшөөрөх
apps.use(cors({ origin: "*" }));

// Жишээ route
apps.get("/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
