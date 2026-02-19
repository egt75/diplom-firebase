const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'Новый проект' },
    content: { type: String, default: '' },
    focals: { type: Array, default: [] },
    arcs: { type: Array, default: [] },
    matPart: { type: Array, default: [] },
    pageMargins: {
        top: { type: Number, default: 96 },
        bottom: { type: Number, default: 96 },
        left: { type: Number, default: 96 },
        right: { type: Number, default: 96 }
    },
    visualizationData: { type: Object, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);