exports.publicProfile = (contractor = {}) => { const { password, ...profile } = contractor; return profile; };
