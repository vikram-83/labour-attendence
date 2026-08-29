exports.normalizeProject = (project = {}) => ({ ...project, name: String(project.name || "").trim() });
