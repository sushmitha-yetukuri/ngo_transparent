import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building2,
  FolderKanban,
  Heart,
  AlertTriangle,
  Users,
  FileText,
  Settings,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
  role: 'donor' | 'ngo' | 'admin';
}

export default function DashboardLayout({ children, role }: DashboardLayoutProps) {
  const location = useLocation();

  const donorLinks = [
    { name: 'Dashboard', path: '/donor/dashboard', icon: LayoutDashboard },
    { name: 'My Donations', path: '/donor/donations', icon: Heart },
    { name: 'Browse Projects', path: '/projects', icon: FolderKanban },
  ];

  const ngoLinks = [
    { name: 'Dashboard', path: '/ngo/dashboard', icon: LayoutDashboard },
    { name: 'My Projects', path: '/ngo/projects', icon: FolderKanban },
    { name: 'Donations Received', path: '/ngo/donations', icon: Heart },
    { name: 'Documents', path: '/ngo/documents', icon: FileText },
    { name: 'Fraud Alerts', path: '/ngo/alerts', icon: AlertTriangle },
  ];

  const adminLinks = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'NGO Verification', path: '/admin/ngos', icon: Building2 },
    { name: 'Fraud Alerts', path: '/admin/alerts', icon: AlertTriangle },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'All Donations', path: '/admin/donations', icon: Heart },
  ];

  const links = role === 'admin' ? adminLinks : role === 'ngo' ? ngoLinks : donorLinks;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full">
      <aside className="hidden lg:block w-64 border-r border-border bg-muted/10 shrink-0">
        <nav className="flex flex-col gap-2 p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                {link.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="container mx-auto p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
