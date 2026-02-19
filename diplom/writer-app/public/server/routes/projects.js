const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const jwt = require('jsonwebtoken');

// Middleware для проверки токена
const auth = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: "No token" });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (e) { res.status(401).json({ error: "Invalid token" }); }
};

// Получить все проекты пользователя
router.get('/', auth, async (req, res) => {
    const projects = await Project.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json(projects);
});

// Создать проект
router.post('/', auth, async (req, res) => {
    const newProject = new Project({ userId: req.userId, ...req.body });
    await newProject.save();
    res.json(newProject);
});

// Обновить проект (для автосохранения)
router.put('/:id', auth, async (req, res) => {
    const updated = await Project.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { $set: req.body },
        { new: true }
    );
    res.json(updated);
});

// Удалить проект
router.delete('/:id', auth, async (req, res) => {
    await Project.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: "Deleted" });
});

module.exports = router;