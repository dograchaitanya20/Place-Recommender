const groupsController = {
  async create(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Create group session not implemented yet." });
  },
  async join(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Join group session not implemented yet." });
  },
  async getById(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Get group session not implemented yet." });
  },
  async vote(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Vote not implemented yet." });
  },
  async close(req, res) {
    res.status(501).json({ code: "NOT_IMPLEMENTED", message: "Close group session not implemented yet." });
  }
};

module.exports = { groupsController };

