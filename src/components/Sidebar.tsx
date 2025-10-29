import { Package, FileText, Filter, Share2, X } from 'lucide-react';

interface SidebarProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({ currentScreen, onNavigate, isMobileOpen = false, onMobileClose }: SidebarProps) {
  const navItems = [
    { id: 'entry', label: 'Fabric Roll Entry', icon: Package },
    { id: 'rules', label: 'Rule Management', icon: FileText },
    { id: 'categorization', label: 'Categorization', icon: Filter },
    { id: 'allocation', label: 'Allocation', icon: Share2 },
    { id: 'logs', label: 'Allocation Logs', icon: FileText },
  ];

  const Desktop = (
    <div className="hidden md:flex w-64 bg-slate-800 text-white h-screen flex-col">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-semibold">Fabric Roll Manager</h1>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );

  const Mobile = (
    <div className={`md:hidden fixed inset-0 z-50 ${isMobileOpen ? '' : 'pointer-events-none'}`}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${isMobileOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onMobileClose}
      />
      <div
        className={`absolute left-0 top-0 h-full w-64 bg-slate-800 text-white transform transition-transform ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Fabric Roll Manager</h1>
          <button onClick={onMobileClose} className="p-2 rounded hover:bg-slate-700" aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>
        <nav className="p-3">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentScreen === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onNavigate(item.id);
                      onMobileClose && onMobileClose();
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );

  return (
    <>
      {Desktop}
      {Mobile}
    </>
  );
}
