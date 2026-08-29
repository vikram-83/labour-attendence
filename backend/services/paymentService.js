exports.isSuccessful = (payment = {}) => payment.status === "paid" || payment.status === "success";
