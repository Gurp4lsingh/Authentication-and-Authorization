const express = require("express");
const documentController = require("../controllers/documentController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", requireAuth, documentController.createDocument);
router.get("/", requireAuth, documentController.getUserDocuments);
router.get("/:id", requireAuth, documentController.getDocumentById);
router.put("/:id", requireAuth, documentController.updateDocument);
router.delete("/:id", requireAuth, documentController.deleteDocument);

module.exports = router;
