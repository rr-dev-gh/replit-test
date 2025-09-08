import { Shield, BarChart3, FileText, FolderOpen, FileBarChart, Settings } from "lucide-react";

interface SidebarProps {
  overallCompliance: number;
}

export function Sidebar({ overallCompliance }: SidebarProps) {
  const navItems = [
    { icon: BarChart3, label: "Dashboard", href: "#dashboard", active: true },
    { icon: FileText, label: "Control Matrix", href: "#controls", active: false },
    { icon: FolderOpen, label: "Evidence Library", href: "#evidence", active: false },
    { icon: FileBarChart, label: "Reports", href: "#reports", active: false },
    { icon: Settings, label: "Settings", href: "#settings", active: false },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex-shrink-0 sidebar-transition">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="text-primary-foreground h-4 w-4" />
          </div>
          <div>
            <h1 className="font-bold text-lg" data-testid="app-title">CloudCompliance</h1>
            <p className="text-xs text-muted-foreground">Evidence Tracking</p>
          </div>
        </div>
      </div>

      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={`flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${
              item.active
                ? "bg-accent text-accent-foreground font-medium"
                : "hover:bg-accent hover:text-accent-foreground"
            }`}
            data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>

      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-muted p-3 rounded-lg text-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-muted-foreground">Overall Compliance</span>
            <span className="font-semibold text-emerald-600" data-testid="overall-compliance-percentage">
              {overallCompliance}%
            </span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div 
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${overallCompliance}%` }}
              data-testid="overall-compliance-bar"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
