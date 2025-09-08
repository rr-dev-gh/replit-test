import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FileUploadZone } from "./file-upload-zone";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Control } from "@shared/schema";

interface EvidenceUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  controls: Control[];
  selectedControlId?: string;
}

export function EvidenceUploadModal({ isOpen, onClose, controls, selectedControlId }: EvidenceUploadModalProps) {
  const [controlId, setControlId] = useState(selectedControlId || "");
  const [description, setDescription] = useState("");
  const [evidenceType, setEvidenceType] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!controlId) throw new Error("Please select a control");
      if (selectedFiles.length === 0) throw new Error("Please select files to upload");
      if (!evidenceType) throw new Error("Please select evidence type");

      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('files', file);
      });
      formData.append('description', description);
      formData.append('evidenceType', evidenceType);

      return apiRequest('POST', `/api/controls/${controlId}/evidence`, formData);
    },
    onSuccess: () => {
      toast({
        title: "Evidence uploaded successfully",
        description: `${selectedFiles.length} file(s) uploaded for control ${controlId}`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/controls'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setControlId(selectedControlId || "");
    setDescription("");
    setEvidenceType("");
    setSelectedFiles([]);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    uploadMutation.mutate();
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="evidence-upload-modal">
        <DialogHeader>
          <DialogTitle>Upload Evidence</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Control Selection */}
          <div className="space-y-2">
            <Label htmlFor="control-select">Select Control</Label>
            <Select value={controlId} onValueChange={setControlId} required>
              <SelectTrigger data-testid="select-control">
                <SelectValue placeholder="Choose a control..." />
              </SelectTrigger>
              <SelectContent>
                {controls.map((control) => (
                  <SelectItem key={control.id} value={control.id}>
                    {control.id} - {control.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Upload Zone */}
          <div className="space-y-2">
            <Label>Upload Files</Label>
            <FileUploadZone
              onFilesSelected={setSelectedFiles}
              selectedFiles={selectedFiles}
              onRemoveFile={handleRemoveFile}
            />
          </div>

          {/* Evidence Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Evidence Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the evidence and how it demonstrates compliance with the selected control..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="resize-none"
              data-testid="textarea-description"
            />
          </div>

          {/* Evidence Type */}
          <div className="space-y-2">
            <Label htmlFor="evidence-type">Evidence Type</Label>
            <Select value={evidenceType} onValueChange={setEvidenceType} required>
              <SelectTrigger data-testid="select-evidence-type">
                <SelectValue placeholder="Select evidence type..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="policy">Policy Document</SelectItem>
                <SelectItem value="procedure">Standard Operating Procedure</SelectItem>
                <SelectItem value="configuration">System Configuration</SelectItem>
                <SelectItem value="screenshot">Screenshot/Image</SelectItem>
                <SelectItem value="audit-report">Audit Report</SelectItem>
                <SelectItem value="certification">Certification/Compliance Report</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              data-testid="button-cancel-upload"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={uploadMutation.isPending}
              data-testid="button-submit-upload"
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload Evidence"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
