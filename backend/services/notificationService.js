exports.unread = (notifications = []) => notifications.filter((notification) => !notification.read);
