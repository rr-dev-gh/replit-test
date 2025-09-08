import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { insertEvidenceFileSchema, insertAuditTrailSchema } from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png', 
      'image/jpg',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPG, PNG, PDF, DOC, DOCX, XLS, XLSX files are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all controls
  app.get("/api/controls", async (req, res) => {
    try {
      const controls = await storage.getControls();
      res.json(controls);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch controls" });
    }
  });

  // Get single control
  app.get("/api/controls/:id", async (req, res) => {
    try {
      const control = await storage.getControl(req.params.id);
      if (!control) {
        return res.status(404).json({ message: "Control not found" });
      }
      res.json(control);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch control" });
    }
  });

  // Update control status
  app.patch("/api/controls/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const control = await storage.updateControlStatus(req.params.id, status);
      if (!control) {
        return res.status(404).json({ message: "Control not found" });
      }

      // Create audit entry
      await storage.createAuditEntry({
        controlId: req.params.id,
        action: `Status changed to ${status}`,
        details: `Control status updated from previous state to ${status}`,
        performedBy: "System User", // In real app, get from authentication
      });

      res.json(control);
    } catch (error) {
      res.status(500).json({ message: "Failed to update control status" });
    }
  });

  // Get evidence for a control
  app.get("/api/controls/:id/evidence", async (req, res) => {
    try {
      const evidence = await storage.getEvidenceByControlId(req.params.id);
      res.json(evidence);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch evidence" });
    }
  });

  // Upload evidence files
  app.post("/api/controls/:id/evidence", upload.array('files', 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const { description, evidenceType } = req.body;
      const controlId = req.params.id;

      // Verify control exists
      const control = await storage.getControl(controlId);
      if (!control) {
        return res.status(404).json({ message: "Control not found" });
      }

      const uploadedFiles = [];
      
      for (const file of files) {
        const evidenceData = insertEvidenceFileSchema.parse({
          controlId,
          fileName: file.filename,
          originalName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          filePath: file.path,
          description,
          evidenceType,
          uploadedBy: "System User", // In real app, get from authentication
        });

        const evidence = await storage.createEvidenceFile(evidenceData);
        uploadedFiles.push(evidence);

        // Create audit entry
        await storage.createAuditEntry({
          controlId,
          action: "Evidence uploaded",
          details: `File "${file.originalname}" uploaded as evidence`,
          performedBy: "System User",
        });
      }

      res.status(201).json(uploadedFiles);
    } catch (error) {
      console.error("Upload error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to upload evidence" });
    }
  });

  // Delete evidence file
  app.delete("/api/evidence/:id", async (req, res) => {
    try {
      const success = await storage.deleteEvidenceFile(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Evidence file not found" });
      }
      res.json({ message: "Evidence file deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete evidence file" });
    }
  });

  // Download evidence file
  app.get("/api/evidence/:id/download", async (req, res) => {
    try {
      // In real implementation, get file from storage and serve it
      res.status(501).json({ message: "Download functionality not implemented" });
    } catch (error) {
      res.status(500).json({ message: "Failed to download file" });
    }
  });

  // Get audit trail for a control
  app.get("/api/controls/:id/audit", async (req, res) => {
    try {
      const auditTrail = await storage.getAuditTrail(req.params.id);
      res.json(auditTrail);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch audit trail" });
    }
  });

  // Get compliance stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getComplianceStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch compliance stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
