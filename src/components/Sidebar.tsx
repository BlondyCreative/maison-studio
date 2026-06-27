'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const Ico = {
  home: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M2 7.5 8 2.5l6 5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5Z"/>
      <path d="M6 14V9.5h4V14"/>
    </svg>
  ),
  list: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M3 4h10M3 8h10M3 12h6"/>
    </svg>
  ),
  spark: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M8 2v3M8 11v3M2 8h3M11 8h3M4.2 4.2l2.1 2.1M9.7 9.7l2.1 2.1M4.2 11.8l2.1-2.1M9.7 6.3l2.1-2.1"/>
    </svg>
  ),
  grid: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <rect x="2.5" y="2.5" width="4.5" height="4.5" rx="0.5"/>
      <rect x="9" y="2.5" width="4.5" height="4.5" rx="0.5"/>
      <rect x="2.5" y="9" width="4.5" height="4.5" rx="0.5"/>
      <rect x="9" y="9" width="4.5" height="4.5" rx="0.5"/>
    </svg>
  ),
  chart: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M2.5 13.5h11"/>
      <rect x="3" y="8" width="2.4" height="4" rx="0.4"/>
      <rect x="6.8" y="5" width="2.4" height="7" rx="0.4"/>
      <rect x="10.6" y="2.5" width="2.4" height="9.5" rx="0.4"/>
    </svg>
  ),
  gear: (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4">
      <circle cx="8" cy="8" r="2"/>
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>
    </svg>
  ),
  wa: (
    <svg viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 1.5A6.5 6.5 0 0 0 2.4 11.4L1.5 14.5l3.2-.84A6.5 6.5 0 1 0 8 1.5Zm3.4 9.1c-.14.4-.82.78-1.14.82-.3.04-.66.06-1.06-.07-.24-.08-.56-.18-.96-.36-1.7-.74-2.82-2.45-2.9-2.57-.08-.12-.7-.93-.7-1.78s.44-1.26.6-1.43c.16-.18.34-.22.46-.22h.32c.1 0 .24-.04.38.29.14.34.46 1.18.5 1.27.04.08.07.18.01.3-.06.12-.09.18-.18.28-.08.1-.18.22-.26.3-.08.08-.18.18-.07.36.1.18.46.76.99 1.23.68.6 1.26.79 1.44.88.18.08.28.08.38-.04.1-.12.42-.49.54-.66.1-.18.22-.14.36-.08.14.06.92.43 1.08.51.16.08.26.12.3.18.04.08.04.4-.1.8Z"/>
    </svg>
  ),
}

interface SidebarProps {
  userName?: string
  userRole?: string
}

export default function Sidebar({ userName = 'Elena Sandoval', userRole = 'Editora · Maison Studio' }: SidebarProps) {
  const pathname = usePathname()

  const navItems = [
    { id: 'inicio',     label: 'Inicio',          icon: Ico.home,  href: '/inicio' },
    { id: 'cartera',    label: 'Mi cartera',       icon: Ico.list,  href: '/cartera' },
    { id: 'crear',      label: 'Crear contenido',  icon: Ico.spark, href: '/crear', badge: 'IA' },
    { id: 'biblioteca', label: 'Mi biblioteca',    icon: Ico.grid,  href: '/biblioteca' },
    { id: 'metricas',   label: 'Métricas',         icon: Ico.chart, href: '/metricas' },
    { id: 'ajustes',    label: 'Ajustes',          icon: Ico.gear,  href: '/ajustes' },
  ]

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    // Navegación dura para que el proxy vea la cookie ya borrada.
    window.location.href = '/login'
  }

  const initial = userName.charAt(0).toUpperCase()

  return (
    <aside className="ss-side">
      <div className="ss-brand">
        <span className="ss-brand-mark"></span>
        <span className="ss-brand-name">Shoteby · State</span>
      </div>
      <div className="ss-brand-sub">Maison Studio</div>

      <nav className="ss-nav">
        {navItems.map(item => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link key={item.id} href={item.href} className={`ss-nav-item${isActive ? ' active' : ''}`}>
              <span className="ss-nav-ico">{item.icon}</span>
              <span>{item.label}</span>
              {item.badge && <span className="ss-nav-badge">{item.badge}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="ss-side-spacer"></div>

      <div className="ss-side-card">
        <h5>¿Necesitas asesoría?</h5>
        <p>El equipo responde en WhatsApp en menos de una hora.</p>
        <a
          href="https://wa.me/521XXXXXXXXXX"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-wa"
        >
          <span style={{ width: 14, height: 14, display: 'inline-flex' }}>{Ico.wa}</span>
          Abrir WhatsApp
        </a>
      </div>

      <div className="ss-user">
        <div className="ss-user-av">{initial}</div>
        <div>
          <div className="ss-user-name">{userName}</div>
          <div className="ss-user-role">{userRole}</div>
        </div>
        <button
          onClick={handleLogout}
          className="ss-user-more"
          title="Cerrar sesión"
          style={{ background: 'none', border: 'none', color: 'var(--ss-cream-dim)', cursor: 'pointer' }}
        >
          ···
        </button>
      </div>
    </aside>
  )
}
