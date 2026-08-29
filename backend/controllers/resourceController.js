exports.list = async (req, res) => res.json({ success: true, data: [], page: Number(req.query.page) || 1 });
exports.get = async (req, res) => res.json({ success: true, data: { id: req.params.id } });
exports.create = async (req, res) => res.status(201).json({ success: true, data: req.body });
exports.update = async (req, res) => res.json({ success: true, data: { id: req.params.id, ...req.body } });
exports.remove = async (req, res) => res.json({ success: true, message: "Resource removed" });
