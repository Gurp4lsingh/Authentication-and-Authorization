const fs = require("fs");
const path = require("path");

const documentsPath = path.join(__dirname, "..", "data", "documents.json");

function readDocuments() {
  const raw = fs.readFileSync(documentsPath, "utf-8");
  return JSON.parse(raw);
}

function writeDocuments(documents) {
  fs.writeFileSync(documentsPath, JSON.stringify(documents, null, 2));
}

function createDocument(doc) {
  const documents = readDocuments();
  documents.push(doc);
  writeDocuments(documents);
  return doc;
}

function findByOwnerId(ownerId) {
  const documents = readDocuments();
  return documents.filter((d) => d.ownerId === ownerId);
}

function findById(documentId) {
  const documents = readDocuments();
  return documents.find((d) => d.documentId === documentId);
}

function updateDocument(documentId, updates) {
  const documents = readDocuments();
  const index = documents.findIndex((d) => d.documentId === documentId);
  if (index === -1) {
    return null;
  }
  const updated = { ...documents[index], ...updates };
  documents[index] = updated;
  writeDocuments(documents);
  return updated;
}

function deleteDocument(documentId) {
  const documents = readDocuments();
  const index = documents.findIndex((d) => d.documentId === documentId);
  if (index === -1) {
    return null;
  }
  const removed = documents.splice(index, 1)[0];
  writeDocuments(documents);
  return removed;
}

module.exports = {
  readDocuments,
  writeDocuments,
  createDocument,
  findByOwnerId,
  findById,
  updateDocument,
  deleteDocument
};
