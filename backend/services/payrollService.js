exports.calculateNet = ({ days = 0, dailyWage = 0, bonus = 0, deduction = 0 }) => days * dailyWage + bonus - deduction;
