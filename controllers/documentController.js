const { v4: uuidv4 } = require("uuid");

const documentModel = require("../models/documentModel");

function createDocument(req, res) {
  const { title, description } = req.body;
  if (!title || !description) {
    return res.status(400).json({ message: "Title and description are required" });
  }

  const now = new Date().toISOString();
  const doc = {
    documentId: uuidv4(),
    title,
    description,
    ownerId: req.session.userId,
    creationDate: now,
    lastUpdatedDate: now
  };

  documentModel.createDocument(doc);
  return res.status(201).json({ message: "Document created", document: doc });
}

function getUserDocuments(req, res) {
  const documents = documentModel.findByOwnerId(req.session.userId);
  let lastVisitedInfo = null;
  const raw = req.cookies.lastVisitedDocument;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed.userId === req.session.userId) {
        lastVisitedInfo = {
          title: parsed.title,
          reviewedAt: parsed.reviewedAt
        };
      }
    } catch (err) {
      lastVisitedInfo = null;
    }
  }

  return res.json({
    documents,
    lastVisited: lastVisitedInfo
  });
}

function getDocumentById(req, res) {
  const doc = documentModel.findById(req.params.id);
  if (!doc) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (doc.ownerId !== req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const lastVisitedPayload = {
    userId: req.session.userId,
    documentId: doc.documentId,
    title: doc.title,
    reviewedAt: new Date().toISOString()
  };
  res.cookie("lastVisitedDocument", JSON.stringify(lastVisitedPayload), {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return res.json({ document: doc });
}

function updateDocument(req, res) {
  const doc = documentModel.findById(req.params.id);
  if (!doc) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (doc.ownerId !== req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const { title, description } = req.body;
  const updates = {
    lastUpdatedDate: new Date().toISOString()
  };
  if (title) {
    updates.title = title;
  }
  if (description) {
    updates.description = description;
  }

  const updated = documentModel.updateDocument(req.params.id, updates);
  return res.json({ message: "Document updated", document: updated });
}

function deleteDocument(req, res) {
  const doc = documentModel.findById(req.params.id);
  if (!doc) {
    return res.status(404).json({ message: "Document not found" });
  }
  if (doc.ownerId !== req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const removed = documentModel.deleteDocument(req.params.id);
  return res.json({ message: "Document deleted", document: removed });
}

module.exports = {
  createDocument,
  getUserDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
};
