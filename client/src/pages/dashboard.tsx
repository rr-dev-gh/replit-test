import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Download, Plus, Filter } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sidebar } from "@/components/sidebar";
import { EvidenceUploadModal } from "@/components/evidence-upload-modal";
import { ControlDetailModal } from "@/components/control-detail-modal";
import type { Control } from "@shared/schema";

export default function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedControlId, setSelectedControlId] = useState<string | null>(null);

  const { data: controls = [], isLoading: controlsLoading } = useQuery<Control[]>({
    queryKey: ["/api/controls"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  // Filter controls based on search and filters
  const filteredControls = useMemo(() => {
    return controls.filter(control => {
      const matchesSearch = !searchTerm || 
        control.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        control.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        control.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !statusFilter || statusFilter === "all" || control.status === statusFilter;
      const matchesCategory = !categoryFilter || categoryFilter === "all" || control.category === categoryFilter;
      
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [controls, searchTerm, statusFilter, categoryFilter]);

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

  const handleViewDetails = (controlId: string) => {
    setSelectedControlId(controlId);
    setIsDetailModalOpen(true);
  };

  const overallCompliance = stats ? 
    Math.round((stats.compliantControls / stats.totalControls) * 100) : 0;

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar overallCompliance={overallCompliance} />
      
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold" data-testid="page-title">Compliance Dashboard</h2>
              <p className="text-sm text-muted-foreground">Monitor and track evidence for cloud control compliance</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                variant="secondary" 
                data-testid="button-export-report"
                onClick={() => {
                  // TODO: Implement export functionality
                }}
              >
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
              <Button 
                data-testid="button-upload-evidence"
                onClick={() => setIsUploadModalOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Upload Evidence
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Controls</p>
                    <p className="text-2xl font-bold" data-testid="stat-total-controls">
                      {statsLoading ? "..." : stats?.totalControls || 0}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-list text-blue-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Compliant</p>
                    <p className="text-2xl font-bold text-emerald-600" data-testid="stat-compliant">
                      {statsLoading ? "..." : stats?.compliantControls || 0}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-check-circle text-emerald-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">In Progress</p>
                    <p className="text-2xl font-bold text-amber-600" data-testid="stat-in-progress">
                      {statsLoading ? "..." : stats?.inProgressControls || 0}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-clock text-amber-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Non-Compliant</p>
                    <p className="text-2xl font-bold text-red-600" data-testid="stat-non-compliant">
                      {statsLoading ? "..." : stats?.nonCompliantControls || 0}
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-exclamation-triangle text-red-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Matrix Table */}
          <Card>
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Cloud Control Matrix</h3>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input 
                      placeholder="Search controls..." 
                      className="pl-9 w-64"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search-controls"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48" data-testid="select-status-filter">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="compliant">Compliant</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                      <SelectItem value="non-compliant">Non-Compliant</SelectItem>
                      <SelectItem value="not-applicable">Not Applicable</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-48" data-testid="select-category-filter">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="Identity & Access Management">Identity & Access Management</SelectItem>
                      <SelectItem value="Data Security">Data Security</SelectItem>
                      <SelectItem value="Network Security">Network Security</SelectItem>
                      <SelectItem value="Incident Response">Incident Response</SelectItem>
                      <SelectItem value="Compliance & Audit">Compliance & Audit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted">
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Control ID</TableHead>
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</TableHead>
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</TableHead>
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</TableHead>
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Updated</TableHead>
                    <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {controlsLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading controls...
                      </TableCell>
                    </TableRow>
                  ) : filteredControls.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No controls found matching your criteria
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredControls.map((control) => (
                      <TableRow 
                        key={control.id} 
                        className="hover:bg-muted/50 transition-colors"
                        data-testid={`row-control-${control.id}`}
                      >
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono font-medium">{control.id}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4">
                          <div className="text-sm font-medium">{control.title}</div>
                          <div className="text-sm text-muted-foreground truncate max-w-xs">{control.description}</div>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-muted-foreground">{control.category}</span>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            className={`status-badge ${getStatusBadgeVariant(control.status)}`}
                            data-testid={`badge-status-${control.id}`}
                          >
                            {control.status.replace('-', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          {new Date(control.lastUpdated).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="px-6 py-4 whitespace-nowrap text-sm">
                          <Button 
                            variant="link" 
                            className="p-0 h-auto font-medium text-primary hover:text-primary/80"
                            onClick={() => handleViewDetails(control.id)}
                            data-testid={`button-view-details-${control.id}`}
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="px-6 py-4 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing <span className="font-medium">{filteredControls.length}</span> of <span className="font-medium">{controls.length}</span> controls
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <EvidenceUploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)}
        controls={controls}
      />

      {selectedControlId && (
        <ControlDetailModal 
          isOpen={isDetailModalOpen}
          onClose={() => {
            setIsDetailModalOpen(false);
            setSelectedControlId(null);
          }}
          controlId={selectedControlId}
        />
      )}
    </div>
  );
}
