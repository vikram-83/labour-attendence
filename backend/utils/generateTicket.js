const generateTicketId = () => {
    const randomNumber = Math.floor(
        1000 + Math.random() * 9000
    );

    return `TK-${randomNumber}`;
};

module.exports = generateTicketId;