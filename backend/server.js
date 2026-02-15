import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express();

app.use(express.json());
app.use(cors());

// CREATE
app.post("/users", async (req, res) => {
  try {
    const { name, email, age } = req.body;

    const user = await prisma.user.create({
      data: { name, email, age },
    });

    return res.status(201).json(user);
  } catch (err) {
    // Unique constraint (email)
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "Email already exists" });
    }
    return res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

// READ with query params (FILTER + PAGINATION)
app.get("/users", async (req, res) => {
  try {
    const { name, email, age, skip, take } = req.query;

    const where = {};

    if (name && String(name).trim() !== "") {
      where.name = { equals: String(name).trim() };
      // ou:
      // where.name = { contains: String(name).trim(), mode: "insensitive" };
    }

    if (email && String(email).trim() !== "") {
      where.email = { contains: String(email).trim(), mode: "insensitive" };
    }

    if (age !== undefined && String(age).trim() !== "") {
      const ageNumber = Number(age);
      if (Number.isNaN(ageNumber)) {
        return res.status(400).json({ error: "age must be a number" });
      }
      where.age = ageNumber;
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
      skip: Number(skip) || 0,
      take: Number(take) || 100,
    });

    return res.status(200).json(users);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

// UPDATE
app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, age } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: { name, email, age },
    });

    return res.status(200).json(user);
  } catch (err) {
    if (err?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "Email already exists" });
    }
    return res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

// DELETE
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({ where: { id } });

    return res.status(204).send();
  } catch (err) {
    if (err?.code === "P2025") {
      return res.status(404).json({ error: "User not found" });
    }
    return res.status(500).json({ error: "Internal server error", details: String(err) });
  }
});

app.listen(3000, () => {
  console.log("API running on http://localhost:3000");
});

// samaramelo2999 
// //Teste12345