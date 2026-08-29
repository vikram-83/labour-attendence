const SupportTicket = require("../models/SupportTicket");
const generateTicketId = require("../utils/generateTicketId");

// ========================================
// CREATE SUPPORT TICKET
// ========================================

const createTicket = async (req, res) => {
    try {
        const {
            workerId,
            workerName,
            category,
            subject,
            description,
            priority
        } = req.body;

        if (
            !workerId ||
            !workerName ||
            !category ||
            !subject ||
            !description
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided"
            });
        }

        let ticketId;

        // Make sure Ticket ID is unique
        while (true) {
            ticketId = generateTicketId();

            const existingTicket =
                await SupportTicket.findOne({ ticketId });

            if (!existingTicket) {
                break;
            }
        }

        const ticket = await SupportTicket.create({
            ticketId,
            workerId,
            workerName,
            category,
            subject,
            description,
            priority: priority || "Medium",
            status: "Open"
        });

        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            ticket
        });

    } catch (error) {
        console.error("Create ticket error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create support ticket",
            error: error.message
        });
    }
};


// ========================================
// GET WORKER TICKETS
// ========================================

const getWorkerTickets = async (req, res) => {
    try {
        const { workerId } = req.params;

        const tickets = await SupportTicket.find({
            workerId
        }).sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });

    } catch (error) {
        console.error("Get worker tickets error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch tickets",
            error: error.message
        });
    }
};


// ========================================
// GET SINGLE TICKET
// ========================================

const getTicketById = async (req, res) => {
    try {
        const { ticketId } = req.params;

        const ticket = await SupportTicket.findOne({
            ticketId
        });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            ticket
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch ticket",
            error: error.message
        });
    }
};


// ========================================
// UPDATE TICKET STATUS
// ========================================

const updateTicketStatus = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "Open",
            "In Progress",
            "Resolved",
            "Closed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ticket status"
            });
        }

        const updateData = {
            status
        };

        if (status === "Resolved") {
            updateData.resolvedAt = new Date();
        }

        const ticket =
            await SupportTicket.findOneAndUpdate(
                { ticketId },
                updateData,
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ticket status updated successfully",
            ticket
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update ticket",
            error: error.message
        });
    }
};


// ========================================
// ADMIN / MANAGER REPLY
// ========================================

const replyToTicket = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const {
            adminReply,
            assignedTo,
            status
        } = req.body;

        const ticket =
            await SupportTicket.findOne({
                ticketId
            });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        if (adminReply !== undefined) {
            ticket.adminReply = adminReply;
        }

        if (assignedTo !== undefined) {
            ticket.assignedTo = assignedTo;
        }

        if (status !== undefined) {
            ticket.status = status;

            if (status === "Resolved") {
                ticket.resolvedAt = new Date();
            }
        }

        await ticket.save();

        return res.status(200).json({
            success: true,
            message: "Ticket updated successfully",
            ticket
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to reply to ticket",
            error: error.message
        });
    }
};


// ========================================
// DELETE TICKET
// ========================================

const deleteTicket = async (req, res) => {
    try {
        const { ticketId } = req.params;

        const ticket =
            await SupportTicket.findOneAndDelete({
                ticketId
            });

        if (!ticket) {
            return res.status(404).json({
                success: false,
                message: "Ticket not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ticket deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete ticket",
            error: error.message
        });
    }
};


// ========================================
// GET ALL TICKETS - ADMIN
// ========================================

const getAllTickets = async (req, res) => {
    try {
        const tickets = await SupportTicket.find()
            .sort({
                createdAt: -1
            });

        return res.status(200).json({
            success: true,
            count: tickets.length,
            tickets
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch all tickets",
            error: error.message
        });
    }
};


module.exports = {
    createTicket,
    getWorkerTickets,
    getTicketById,
    updateTicketStatus,
    replyToTicket,
    deleteTicket,
    getAllTickets
};