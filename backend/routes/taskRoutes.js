import express from "express";
import protect from "../middleware/auth.js";
import Task from "../models/Task.js";

const router = express.Router();

router.post("/", protect, async (req, res) => {
  const { purpose, time, description, isImportant } = req.body;

  try {
    const newTask = new Task({
      user: req.user.id,
      purpose,
      time,
      description,
      isImportant: isImportant || false,
    });

    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.get("/", protect, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 10;
  const skip = (page - 1) * limit;
  const search = req.query.search || "";

  try {
    const searchQuery = {
      user: req.user.id,
      purpose: { $regex: search, $options: "i" },
    };

    const tasks = await Task.find(searchQuery)
      .sort({ time: 1 })
      .skip(skip)
      .limit(limit);

    const totalTasks = await Task.countDocuments(searchQuery);

    res.json({
      tasks,
      totalPages: Math.ceil(totalTasks / limit),
      currentPage: page,
      totalTasks,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.put("/:id", protect, async (req, res) => {
  const { purpose, time, description, isImportant } = req.body;

  const taskFields = { purpose, time, description, isImportant };

  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: "Task not found" });

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: taskFields },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: "Task not found" });

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    await Task.deleteOne({ _id: req.params.id });

    res.json({ msg: "Task removed" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

export default router;
