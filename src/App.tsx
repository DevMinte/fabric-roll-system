import { useState } from 'react';
import Sidebar from './components/Sidebar';
import FabricRollEntry from './screens/FabricRollEntry';
import RuleManagement from './screens/RuleManagement';
import Categorization from './screens/Categorization';
import Allocation from './screens/Allocation';
import AllocationLogs from './screens/AllocationLogs';
import Login from './screens/Login';

function App() {
  const [currentScreen, setCurrentScreen] = useState('entry');
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'entry':
        return <FabricRollEntry />;
      case 'rules':
        return <RuleManagement />;
      case 'categorization':
        return <Categorization />;
      case 'allocation':
        return <Allocation />;
      case 'logs':
        return <AllocationLogs />;
      default:
        return <FabricRollEntry />;
    }
  };

  const isAuthed = Boolean(localStorage.getItem('token'));

  if (!isAuthed) {
    return <Login onLogin={() => window.location.reload()} />;
  }

  return (
    <div className="flex h-screen bg-slate-100">
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <main className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-30 md:hidden bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => setMobileOpen(true)}
              className="px-3 py-2 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              Menu
            </button>
            <span className="text-sm text-slate-600">Fabric Roll Manager</span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto p-4 md:p-8">{renderScreen()}</div>
      </main>
    </div>
  );
}

export default App;
