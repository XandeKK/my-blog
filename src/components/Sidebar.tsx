import { Link, useLocation } from 'react-router-dom';
import {
  Archive,
  Contrast,
  Home,
  Info,
  ListTree,
  Mail,
  Rss,
  Tags
} from 'lucide-react';
import { SITE_CONFIG, withBase } from '../config/site';
import { useTheme } from '../context/ThemeContext';
import { GithubIcon, LinkedinIcon } from './BrandIcons';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ICONS: Record<string, typeof Home> = {
  home: Home,
  categories: ListTree,
  tags: Tags,
  archives: Archive,
  about: Info
};

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const location = useLocation();
  const { mode, toggleTheme } = useTheme();

  const isNavActive = (key: string, to: string) => {
    const path = location.pathname;
    if (key === 'home') {
      return path === '/' || /^\/page\d+\/?$/.test(path);
    }
    return path === to || path === to.replace(/\/$/, '');
  };

  return (
    <aside
      aria-label="Barra lateral"
      className={`fixed top-0 left-0 bottom-0 z-40 w-[260px] flex flex-col justify-between border-r transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--sidebar-border-color)'
      }}
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Profile Header */}
        <header className="pt-12 pb-6 pl-9 pr-5">
          <Link
            to="/"
            onClick={onCloseMobile}
            className="block w-[112px] h-[112px] rounded-full overflow-hidden shadow-sm transition-transform duration-300 hover:scale-[1.03]"
            style={{
              boxShadow: '0 0 0 2px var(--avatar-border-color)'
            }}
          >
            <span
              role="img"
              aria-label={SITE_CONFIG.title}
              className="block w-full h-full bg-cover bg-center"
              style={{
                backgroundImage: `url("${withBase(SITE_CONFIG.avatar)}")`
              }}
            />
          </Link>

          <Link
            to="/"
            onClick={onCloseMobile}
            className="block mt-5 text-[1.6rem] font-black leading-tight tracking-tight transition-colors"
            style={{
              fontFamily: "'Lato', sans-serif",
              color: 'var(--site-title-color)'
            }}
          >
            {SITE_CONFIG.title}
          </Link>

          <p
            className="mt-1.5 text-[0.95rem] italic leading-snug"
            style={{ color: 'var(--site-subtitle-color)' }}
          >
            {SITE_CONFIG.tagline}
          </p>
        </header>

        {/* Navigation Links */}
        <nav aria-label="Menu principal" className="px-4 mt-2">
          <ul className="space-y-1">
            {SITE_CONFIG.navItems.map((item) => {
              const Icon = NAV_ICONS[item.key] || Home;
              const active = isNavActive(item.key, item.to);
              return (
                <li key={item.key}>
                  <Link
                    to={item.to}
                    onClick={onCloseMobile}
                    aria-current={active ? 'page' : undefined}
                    className="flex items-center gap-4 px-5 py-2.5 rounded-xl text-[0.92rem] font-semibold tracking-wider transition-colors"
                    style={{
                      color: active
                        ? 'var(--sidebar-active-color)'
                        : 'var(--sidebar-muted-color)',
                      backgroundColor: active
                        ? 'var(--sidebar-hover-bg)'
                        : 'transparent'
                    }}
                  >
                    <Icon className="w-[17px] h-[17px] shrink-0 opacity-80" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Sidebar Bottom Controls */}
      <div className="px-7 py-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            mode === 'dark'
              ? 'Alternar para modo claro'
              : 'Alternar para modo escuro'
          }
          title={
            mode === 'dark'
              ? 'Alternar para modo claro'
              : 'Alternar para modo escuro'
          }
          className="w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--sidebar-btn-bg)',
            color: 'var(--sidebar-btn-color)',
            boxShadow: '0 0 2px 0 var(--sidebar-border-color)'
          }}
        >
          <Contrast className="w-4 h-4" />
        </button>

        <span
          className="w-1 h-1 rounded-full mx-0.5"
          style={{ backgroundColor: 'var(--sidebar-muted-color)', opacity: 0.4 }}
          aria-hidden="true"
        />

        {SITE_CONFIG.contacts.map((contact) => {
          const href =
            contact.type === 'rss' ? withBase(contact.href) : contact.href;
          return (
            <a
              key={contact.type}
              href={href}
              aria-label={contact.label}
              title={contact.label}
              target={contact.external ? '_blank' : undefined}
              rel={contact.external ? 'noopener noreferrer' : undefined}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
              style={{
                backgroundColor: 'var(--sidebar-btn-bg)',
                color: 'var(--sidebar-btn-color)',
                boxShadow: '0 0 2px 0 var(--sidebar-border-color)'
              }}
            >
              {contact.type === 'github' && <GithubIcon className="w-4 h-4" />}
              {contact.type === 'email' && <Mail className="w-4 h-4" />}
              {contact.type === 'linkedin' && <LinkedinIcon className="w-4 h-4" />}
              {contact.type === 'rss' && <Rss className="w-4 h-4" />}
            </a>
          );
        })}
      </div>
    </aside>
  );
}
