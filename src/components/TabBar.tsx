import { NavLink } from 'react-router-dom';
import { copy } from '../copy';
import { cx } from '../lib/cx';

const TABS = [
  { to: '/', label: copy.tabs.today, icon: 'sun' },
  { to: '/skills', label: copy.tabs.skills, icon: 'grid' },
  { to: '/progress', label: copy.tabs.progress, icon: 'map' },
  { to: '/settings', label: copy.tabs.settings, icon: 'sliders' },
] as const;

export function TabBar() {
  return (
    <nav className="tabbar" aria-label={copy.tabs.nav}>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.to === '/'} className={({ isActive }) => cx('tab', isActive && 'is-active')}>
          <TabIcon name={tab.icon} />
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function TabIcon({ name }: { name: (typeof TABS)[number]['icon'] }) {
  if (name === 'sun') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
      </svg>
    );
  }
  if (name === 'grid') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
      </svg>
    );
  }
  if (name === 'map') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 6.5 9.5 4l5 2.5L19 4v13.5L14.5 20l-5-2.5L5 20V6.5Z" />
        <path d="M9.5 4v13.5M14.5 6.5V20" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 8h16M4 16h16" />
      <circle cx="9" cy="8" r="2.2" />
      <circle cx="15" cy="16" r="2.2" />
    </svg>
  );
}
