exports.calculateMinutes = (checkIn, checkOut) => checkIn && checkOut ? Math.max(0, Math.round((new Date(checkOut) - new Date(checkIn)) / 60000)) : 0;
