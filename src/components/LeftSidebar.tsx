import React from 'react';
import { Moon, Receipt, Settings2, Store, Sun } from 'lucide-react';
import { NavSection, ThemeMode } from '../types/pos';
import { SuvaiciousLogo } from './SuvaiciousLogo';

interface LeftSidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenBillSettings: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ReactNode }[] = [
  { id: 'billing', label: 'Billing', icon: <Receipt size={20} /> },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeNav,
  onSelectNav,
  theme,
  onToggleTheme,
  onOpenBillSettings,
}) => {
  return (
    <aside className="left-sidebar" aria-label="POS Main Navigation">
      <div className="left-sidebar__brand">
        <div className="left-sidebar__logo" title="Suvaicious POS">
          <SuvaiciousLogo
            variant={theme === 'light' ? 'cream' : 'dark'}
            size={42}
          />
        </div>
        <span className="left-sidebar__brand-name">Suvaicious</span>
        <span className="left-sidebar__brand-sub">POS</span>
      </div>

      <nav className="left-sidebar__nav" role="tablist" aria-label="POS Tabs">
        {NAV_ITEMS.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectNav(item.id)}
              className={`left-sidebar__item ${
                isActive ? 'left-sidebar__item--active' : ''
              }`}
              title={item.label}
            >
              <span className="left-sidebar__icon">{item.icon}</span>
              <span className="left-sidebar__label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="left-sidebar__footer">
        <button
          type="button"
          className="left-sidebar__theme-btn"
          onClick={onOpenBillSettings}
          title="Customize Bill & Receipt"
          aria-label="Customize Bill & Receipt"
        >
          <Settings2 size={16} />
          <span>Bill Setup</span>
        </button>
        <button
          type="button"
          className="left-sidebar__theme-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          aria-label={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
        <div className="left-sidebar__outlet" title="Suvaicious Bistro — Indiranagar">
          <Store size={16} />
          <span>BLR-01</span>
        </div>
        <div className="left-sidebar__shift">
          <span className="shift-dot" />
          <span>Shift On</span>
        </div>
      </div>
    </aside>
  );
};
