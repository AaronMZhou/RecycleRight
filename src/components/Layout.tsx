import { Outlet, NavLink } from 'react-router-dom';
import { Home, Camera, MapPin, Clock, Trophy, Settings } from 'lucide-react';

const tabs = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/scan', icon: Camera, label: 'Scan' },
  { to: '/map', icon: MapPin, label: 'Map' },
  { to: '/history', icon: Clock, label: 'History' },
  { to: '/leaderboard', icon: Trophy, label: 'Board' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Layout() {
  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <nav className="border-t bg-card/80 backdrop-blur-lg flex justify-around py-2 pb-3 shrink-0">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[10px] font-medium transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
