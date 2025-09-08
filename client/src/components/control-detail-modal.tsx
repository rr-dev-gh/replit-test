import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, Download, Trash2, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { EvidenceUploadModal } from "./evidence-upload-modal";
import type { Control, EvidenceFile, AuditTrail } from "@shared/schema";

interface ControlDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  controlId: string;
}

export function ControlDetailModal({ isOpen, onClose, controlId }: ControlDetailModalProps) {
  const [newStatus, setNewStatus] = useState("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: control, isLoading: controlLoading } = useQuery<Control>({
    queryKey: ["/api/controls", controlId],
    enabled: !!controlId,
  });

  const { data: evidence = [], isLoading: evidenceLoading } = useQuery<EvidenceFile[]>({
    queryKey: ["/api/controls", controlId, "evidence"],
    enabled: !!controlId,
  });

  const { data: auditTrail = [], isLoading: auditLoading } = useQuery<AuditTrail[]>({
    queryKey: ["/api/controls", controlId, "audit"],
    enabled: !!controlId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return apiRequest('PATCH', `/api/controls/${controlId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Status updated",
        description: "Control status has been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/controls'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/controls', controlId, 'audit'] });
      setNewStatus("");
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteEvidenceMutation = useMutation({
    mutationFn: async (evidenceId: string) => {
      return apiRequest('DELETE', `/api/evidence/${evidenceId}`);
    },
    onSuccess: () => {
      toast({
        title: "Evidence deleted",
        description: "Evidence file has been deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/controls', controlId, 'evidence'] });
      queryClient.invalidateQueries({ queryKey: ['/api/controls'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "compliant":
        return "bg-emerald-100 text-emerald-800";
      case "in-progress":
        return "bg-amber-100 text-amber-800";
      case "non-compliant":
        return "bg-red-100 text-red-800";
      case "not-applicable":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return 'fas fa-file-pdf text-red-600';
    if (mimeType.includes('word')) return 'fas fa-file-word text-blue-600';
    if (mimeType.includes('excel') || mimeType.includes('sheet')) return 'fas fa-file-excel text-green-600';
    if (mimeType.includes('image')) return 'fas fa-image text-purple-600';
    return 'fas fa-file text-gray-600';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleStatusUpdate = () => {
    if (newStatus) {
      updateStatusMutation.mutate(newStatus);
    }
  };

  if (!control && !controlLoading) {
    return null;
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="control-detail-modal">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle data-testid="modal-title">
                  {controlLoading ? "Loading..." : `${control?.id} - ${control?.title}`}
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {control?.category}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                {control && (
                  <Badge 
                    className={`status-badge ${getStatusBadgeVariant(control.status)}`}
                    data-testid="control-status-badge"
                  >
                    {control.status.replace('-', ' ')}
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Control Description */}
            <div>
              <h4 className="text-sm font-semibold mb-2">Description</h4>
              <p className="text-sm text-muted-foreground">
                {controlLoading ? "Loading..." : control?.description}
              </p>
            </div>

            {/* Evidence Files */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-semibold">
                  Evidence Files ({evidenceLoading ? "..." : evidence.length})
                </h4>
                <Button
                  size="sm"
                  onClick={() => setIsUploadModalOpen(true)}
                  data-testid="button-add-evidence"
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add Evidence
                </Button>
              </div>
              
              {evidenceLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading evidence...</div>
              ) : evidence.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No evidence files uploaded for this control
                </div>
              ) : (
                <div className="space-y-3">
                  {evidence.map((file) => (
                    <Card key={file.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-white rounded flex items-center justify-center border">
                            <i className={getFileIcon(file.mimeType)} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="text-sm font-medium" data-testid={`evidence-name-${file.id}`}>
                              {file.originalName}
                            </h5>
                            {file.description && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {file.description}
                              </p>
                            )}
                            <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                              <span>{formatFileSize(file.fileSize)}</span>
                              <span>Uploaded: {new Date(file.uploadedAt).toLocaleDateString()}</span>
                              {file.evidenceType && (
                                <span className="capitalize">{file.evidenceType.replace('-', ' ')}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80"
                            data-testid={`button-preview-${file.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary hover:text-primary/80"
                            data-testid={`button-download-${file.id}`}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700"
                            onClick={() => deleteEvidenceMutation.mutate(file.id)}
                            disabled={deleteEvidenceMutation.isPending}
                            data-testid={`button-delete-${file.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Audit Trail */}
            <div>
              <h4 className="text-sm font-semibold mb-4">Audit Trail</h4>
              {auditLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading audit trail...</div>
              ) : auditTrail.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No audit trail available for this control
                </div>
              ) : (
                <div className="space-y-3">
                  {auditTrail.map((event) => (
                    <div key={event.id} className="flex items-start space-x-3 text-sm">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium">{event.action}</p>
                        {event.details && (
                          <p className="text-muted-foreground">{event.details}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(event.performedAt).toLocaleString()} by {event.performedBy}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Control Status Update */}
            <div className="border-t border-border pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold mb-1">Update Control Status</h4>
                  <p className="text-xs text-muted-foreground">Change the compliance status of this control</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="w-48" data-testid="select-new-status">
                      <SelectValue placeholder="Select new status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compliant">Compliant</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="non-compliant">Non-Compliant</SelectItem>
                      <SelectItem value="not-applicable">Not Applicable</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleStatusUpdate}
                    disabled={!newStatus || updateStatusMutation.isPending}
                    data-testid="button-save-status"
                  >
                    {updateStatusMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <EvidenceUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        controls={control ? [control] : []}
        selectedControlId={controlId}
      />
    </>
  );
}
