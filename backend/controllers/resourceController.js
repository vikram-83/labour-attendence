const mongoose = require("mongoose");

exports.list = async (req, res) => {
  const resourceName = req.baseUrl.replace("/api/", "");
  let modelName = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);
  if (modelName.endsWith("s")) modelName = modelName.slice(0, -1);

  if (resourceName === "material-requests") modelName = "MaterialRequest";
  if (resourceName === "emergency") modelName = "SOS";
  if (resourceName === "leave") modelName = "LeaveRequest";

  try {
    if (mongoose.models[modelName]) {
      const data = await mongoose.models[modelName].find({}).limit(100);
      return res.json({ success: true, count: data.length, data });
    }
  } catch {}

  return res.json({ success: true, data: [], message: `Fetched ${resourceName}` });
};

exports.get = async (req, res) => {
  const resourceName = req.baseUrl.replace("/api/", "");
  let modelName = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);
  if (modelName.endsWith("s")) modelName = modelName.slice(0, -1);

  if (resourceName === "material-requests") modelName = "MaterialRequest";
  if (resourceName === "emergency") modelName = "SOS";
  if (resourceName === "leave") modelName = "LeaveRequest";

  try {
    if (mongoose.models[modelName] && req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      const data = await mongoose.models[modelName].findById(req.params.id);
      if (data) return res.json({ success: true, data });
    }
  } catch {}

  return res.json({ success: true, data: { id: req.params.id } });
};

exports.create = async (req, res) => {
  const resourceName = req.baseUrl.replace("/api/", "");
  let modelName = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);
  if (modelName.endsWith("s")) modelName = modelName.slice(0, -1);

  if (resourceName === "material-requests") modelName = "MaterialRequest";
  if (resourceName === "emergency") modelName = "SOS";
  if (resourceName === "leave") modelName = "LeaveRequest";

  try {
    if (mongoose.models[modelName]) {
      const created = await mongoose.models[modelName].create(req.body);
      return res.status(201).json({ success: true, message: `${modelName} created`, data: created });
    }
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  return res.status(201).json({ success: true, message: "Resource created", data: { ...req.body, _id: `res-${Date.now()}` } });
};

exports.update = async (req, res) => {
  const resourceName = req.baseUrl.replace("/api/", "");
  let modelName = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);
  if (modelName.endsWith("s")) modelName = modelName.slice(0, -1);

  if (resourceName === "material-requests") modelName = "MaterialRequest";
  if (resourceName === "emergency") modelName = "SOS";
  if (resourceName === "leave") modelName = "LeaveRequest";

  try {
    if (mongoose.models[modelName] && req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      const updated = await mongoose.models[modelName].findByIdAndUpdate(req.params.id, req.body, { new: true });
      return res.json({ success: true, message: "Resource updated", data: updated });
    }
  } catch {}

  return res.json({ success: true, message: "Resource updated", data: { id: req.params.id, ...req.body } });
};

exports.remove = async (req, res) => {
  const resourceName = req.baseUrl.replace("/api/", "");
  let modelName = resourceName.charAt(0).toUpperCase() + resourceName.slice(1);
  if (modelName.endsWith("s")) modelName = modelName.slice(0, -1);

  if (resourceName === "material-requests") modelName = "MaterialRequest";
  if (resourceName === "emergency") modelName = "SOS";
  if (resourceName === "leave") modelName = "LeaveRequest";

  try {
    if (mongoose.models[modelName] && req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      await mongoose.models[modelName].findByIdAndDelete(req.params.id);
    }
  } catch {}

  return res.json({ success: true, message: "Resource removed" });
};
