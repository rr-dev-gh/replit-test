import { type Control, type InsertControl, type EvidenceFile, type InsertEvidenceFile, type AuditTrail, type InsertAuditTrail } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Controls
  getControls(): Promise<Control[]>;
  getControl(id: string): Promise<Control | undefined>;
  createControl(control: InsertControl): Promise<Control>;
  updateControlStatus(id: string, status: string): Promise<Control | undefined>;
  
  // Evidence Files
  getEvidenceByControlId(controlId: string): Promise<EvidenceFile[]>;
  createEvidenceFile(evidence: InsertEvidenceFile): Promise<EvidenceFile>;
  deleteEvidenceFile(id: string): Promise<boolean>;
  
  // Audit Trail
  getAuditTrail(controlId: string): Promise<AuditTrail[]>;
  createAuditEntry(entry: InsertAuditTrail): Promise<AuditTrail>;
  
  // Stats
  getComplianceStats(): Promise<{
    totalControls: number;
    compliantControls: number;
    inProgressControls: number;
    nonCompliantControls: number;
  }>;
}

export class MemStorage implements IStorage {
  private controls: Map<string, Control>;
  private evidenceFiles: Map<string, EvidenceFile>;
  private auditTrail: Map<string, AuditTrail>;

  constructor() {
    this.controls = new Map();
    this.evidenceFiles = new Map();
    this.auditTrail = new Map();
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Initialize with sample cloud control matrix data
    const sampleControls: Control[] = [
      {
        id: "IAM-001",
        title: "User Access Management",
        description: "Ensure proper user authentication and authorization controls are in place to manage user access to systems and data.",
        category: "Identity & Access Management",
        status: "compliant",
        lastUpdated: new Date("2023-12-15T14:30:00Z"),
      },
      {
        id: "DATA-005",
        title: "Data Encryption at Rest",
        description: "Implement encryption for data stored in databases and file systems to protect sensitive information.",
        category: "Data Security",
        status: "in-progress",
        lastUpdated: new Date("2023-12-12T10:15:00Z"),
      },
      {
        id: "NET-002",
        title: "Network Firewall Configuration",
        description: "Configure network firewalls to control traffic flow and access between network segments.",
        category: "Network Security",
        status: "compliant",
        lastUpdated: new Date("2023-12-14T16:45:00Z"),
      },
      {
        id: "IRM-003",
        title: "Incident Response Plan",
        description: "Maintain documented incident response procedures and communication plans for security incidents.",
        category: "Incident Response",
        status: "non-compliant",
        lastUpdated: new Date("2023-11-28T09:20:00Z"),
      },
      {
        id: "COMP-001",
        title: "Compliance Monitoring",
        description: "Implement continuous monitoring and reporting for regulatory compliance requirements.",
        category: "Compliance & Audit",
        status: "compliant",
        lastUpdated: new Date("2023-12-10T11:30:00Z"),
      },
    ];

    sampleControls.forEach(control => {
      this.controls.set(control.id, control);
    });
  }

  async getControls(): Promise<Control[]> {
    return Array.from(this.controls.values());
  }

  async getControl(id: string): Promise<Control | undefined> {
    return this.controls.get(id);
  }

  async createControl(insertControl: InsertControl): Promise<Control> {
    const control: Control = {
      ...insertControl,
      lastUpdated: new Date(),
    };
    this.controls.set(control.id, control);
    return control;
  }

  async updateControlStatus(id: string, status: string): Promise<Control | undefined> {
    const control = this.controls.get(id);
    if (!control) return undefined;
    
    const updatedControl: Control = {
      ...control,
      status: status as any,
      lastUpdated: new Date(),
    };
    this.controls.set(id, updatedControl);
    return updatedControl;
  }

  async getEvidenceByControlId(controlId: string): Promise<EvidenceFile[]> {
    return Array.from(this.evidenceFiles.values()).filter(
      file => file.controlId === controlId
    );
  }

  async createEvidenceFile(insertEvidence: InsertEvidenceFile): Promise<EvidenceFile> {
    const id = randomUUID();
    const evidence: EvidenceFile = {
      id,
      ...insertEvidence,
      uploadedAt: new Date(),
    };
    this.evidenceFiles.set(id, evidence);
    return evidence;
  }

  async deleteEvidenceFile(id: string): Promise<boolean> {
    return this.evidenceFiles.delete(id);
  }

  async getAuditTrail(controlId: string): Promise<AuditTrail[]> {
    return Array.from(this.auditTrail.values())
      .filter(entry => entry.controlId === controlId)
      .sort((a, b) => b.performedAt.getTime() - a.performedAt.getTime());
  }

  async createAuditEntry(insertEntry: InsertAuditTrail): Promise<AuditTrail> {
    const id = randomUUID();
    const entry: AuditTrail = {
      id,
      ...insertEntry,
      performedAt: new Date(),
    };
    this.auditTrail.set(id, entry);
    return entry;
  }

  async getComplianceStats(): Promise<{
    totalControls: number;
    compliantControls: number;
    inProgressControls: number;
    nonCompliantControls: number;
  }> {
    const controls = Array.from(this.controls.values());
    return {
      totalControls: controls.length,
      compliantControls: controls.filter(c => c.status === "compliant").length,
      inProgressControls: controls.filter(c => c.status === "in-progress").length,
      nonCompliantControls: controls.filter(c => c.status === "non-compliant").length,
    };
  }
}

export const storage = new MemStorage();
