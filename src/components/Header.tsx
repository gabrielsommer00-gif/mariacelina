import { ChevronDown, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, Department, StoreSettings } from '../types';
import { DEPARTMENT_LABELS, groupCategoriesByDepartment } from '../utils/departments';
import { LogoMark } from './Logo';

interface HeaderProps {
  settings: StoreSettings;
  categories: Category[];
  bagCount: number;
  activeSection: string;
  onNavigateHome: () => void;
  onNavigateDepartment: (department: Department, categorySlug?: string, onlyOffers?: boolean) => void;
  onNavigateCatalog: (onlyOffers?: boolean, query?: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenBag: () => void;
  onOpenContact: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  categories,
  bagCount,
  activeSection,
  onNavigateHome,
  onNavigateDepartment,
  onNavigateCatalog,
  onNavigateSection,
  onOpenBag,
  onOpenContact,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<Department | null>(null);
  const [expandedMobileDept, setExpandedMobileDept] = useState<Department | null>('feminino');
  const [mobileSearch, setMobileSearch] = useState('');
  const closeTimeoutRef = useRef<number | null>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);

  const femGroups = useMemo(
    () => groupCategoriesByDepartment(categories, 'feminino'),
    [categories]
  );
  const mascGroups = useMemo(
    () => groupCategoriesByDepartment(categories, 'masculino'),
    [categories]
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const openMenu = (dept: Department) => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(dept);
  };

  const scheduleCloseMenu = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 140);
  };

  const navLinkClass = (isActive: boolean) =>
    `relative py-1.5 inline-flex items-center gap-1 whitespace-nowrap shrink-0 tracking-[0.07em] uppercase text-xs font-medium transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:bg-gradient-to-r after:from-[#D6B879] after:to-[#B08A45] after:transition-all after:duration-200 ${
      isActive
        ? 'text-[#D6B879] after:w-full'
        : 'text-[#E8DCC5]/85 hover:text-[#D6B879] after:w-0 hover:after:w-full'
    }`;

  const renderDesktopDropdown = (dept: Department) => {
    const groups = dept === 'feminino' ? femGroups : mascGroups;
    const label = DEPARTMENT_LABELS[dept];

    return (
      <div
        onMouseEnter={() => openMenu(dept)}
        onMouseLeave={scheduleCloseMenu}
        className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50 w-[min(92vw,760px)]"
      >
        <div className="bg-[#100D0A] border border-[#B08A45]/45 rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] p-6 text-[#F7F1E7]">
          <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#B08A45]/25">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D6B879]">
                Departamento Exclusivo
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#F7F1E7] mt-0.5">
                {label.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                onNavigateDepartment(dept);
              }}
              className="btn-gold-primary px-4 py-2 rounded-sm text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap cursor-pointer"
            >
              Ver todo o departamento
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6">
            {groups.map(({ group, items }) => (
              <div key={group} className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B879] pb-1.5 border-b border-[#B08A45]/20">
                  {group}
                </p>
                <ul className="space-y-1 max-h-64 overflow-y-auto pr-1">
                  {items.map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          onNavigateDepartment(dept, cat.slug);
                        }}
                        className="w-full text-left py-1 text-xs text-[#E8DCC5]/85 hover:text-[#D6B879] transition-colors cursor-pointer truncate"
                      >
                        {cat.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <header
      ref={navContainerRef}
      className="sticky top-0 z-40 bg-[#100D0A]/96 backdrop-blur-md border-b border-[#B08A45]/40 shadow-[0_6px_24px_rgba(16,13,10,0.35)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Official Maria Celina Brand Emblem */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setOpenDropdown(null);
            onNavigateHome();
          }}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D6B879] rounded-sm cursor-pointer"
        >
          <LogoMark
            className="h-10 sm:h-11 w-auto rounded-sm border border-[#B08A45]/30"
            logoUrl={settings.logoUrl}
          />
          <span className="hidden sm:inline font-serif text-lg lg:text-xl font-semibold tracking-wide text-[#D6B879]">
            {settings.storeName}
          </span>
        </button>

        {/* Zone 2: Desktop Navigation with FEMININO & MASCULINO Dropdowns */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 lg:gap-7"
        >
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              onNavigateHome();
            }}
            className={navLinkClass(activeSection === 'inicio')}
          >
            Início
          </button>

          {/* FEMININO Dropdown */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => openMenu('feminino')}
            onMouseLeave={scheduleCloseMenu}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'feminino'}
              onClick={() => {
                setOpenDropdown(null);
                onNavigateDepartment('feminino');
              }}
              className={navLinkClass(activeSection === 'feminino')}
            >
              <span>Feminino</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'feminino' ? 'rotate-180 text-[#D6B879]' : ''
                }`}
              />
            </button>
            {openDropdown === 'feminino' && renderDesktopDropdown('feminino')}
          </div>

          {/* MASCULINO Dropdown */}
          <div
            className="relative flex items-center"
            onMouseEnter={() => openMenu('masculino')}
            onMouseLeave={scheduleCloseMenu}
          >
            <button
              type="button"
              aria-expanded={openDropdown === 'masculino'}
              onClick={() => {
                setOpenDropdown(null);
                onNavigateDepartment('masculino');
              }}
              className={navLinkClass(activeSection === 'masculino')}
            >
              <span>Masculino</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openDropdown === 'masculino' ? 'rotate-180 text-[#D6B879]' : ''
                }`}
              />
            </button>
            {openDropdown === 'masculino' && renderDesktopDropdown('masculino')}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              onNavigateSection('galeria');
            }}
            className={navLinkClass(activeSection === 'galeria')}
          >
            Galeria
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              onNavigateCatalog(true);
            }}
            className={navLinkClass(activeSection === 'ofertas')}
          >
            Ofertas
          </button>

          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              onNavigateCatalog(false);
            }}
            className={navLinkClass(activeSection === 'busca')}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Buscar</span>
          </button>
        </nav>

        {/* Zone 3: Bag + Contact + Responsive Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Abrir sacola de interesse (${bagCount} peças)`}
            className="btn-gold-secondary-dark inline-flex items-center justify-center gap-2 min-h-[40px] px-3 sm:px-3.5 py-2 rounded-sm text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#D6B879]" />
            <span className="hidden sm:inline text-[#E8DCC5]">Sacola</span>
            <span className="tabular-nums font-semibold text-xs text-[#D6B879]">
              ({bagCount})
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenContact}
            className="btn-gold-primary hidden sm:inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-sm text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Atendimento</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-[#B08A45]/45 text-[#D6B879] hover:bg-[#1C1712] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#100D0A] border-t border-[#B08A45]/30 px-4 py-4 max-h-[82vh] overflow-y-auto space-y-3">
          {/* Global Mobile Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              onNavigateCatalog(false, mobileSearch.trim());
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#D6B879]/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={mobileSearch}
                onChange={(e) => setMobileSearch(e.target.value)}
                placeholder="Buscar em toda a loja..."
                className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-sm bg-[#1C1712] border border-[#B08A45]/40 text-sm text-[#F7F1E7] placeholder:text-[#E8DCC5]/50 focus:outline-none focus:border-[#D6B879]"
              />
            </div>
            <button
              type="submit"
              className="btn-gold-primary min-h-[42px] px-4 rounded-sm text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Ir
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateHome();
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium tracking-wider uppercase text-[#E8DCC5] hover:text-[#D6B879] border-b border-[#B08A45]/15 cursor-pointer"
          >
            Início
          </button>

          {/* Mobile Department Accordions */}
          {(['feminino', 'masculino'] as Department[]).map((dept) => {
            const isExpanded = expandedMobileDept === dept;
            const groups = dept === 'feminino' ? femGroups : mascGroups;
            const label = DEPARTMENT_LABELS[dept];

            return (
              <div key={dept} className="border-b border-[#B08A45]/20 pb-2">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigateDepartment(dept);
                    }}
                    className="flex-1 text-left px-3 py-2.5 text-sm font-semibold tracking-wider uppercase text-[#D6B879] cursor-pointer"
                  >
                    {label.title}
                  </button>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={`Expandir categorias de ${label.title}`}
                    onClick={() => setExpandedMobileDept(isExpanded ? null : dept)}
                    className="p-2.5 text-[#D6B879] cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                {isExpanded && (
                  <div className="px-3 pt-1 pb-2 space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigateDepartment(dept);
                      }}
                      className="w-full text-left text-xs font-semibold text-[#F7F1E7] underline underline-offset-4 py-1 cursor-pointer"
                    >
                      Abrir página exclusiva {label.short} →
                    </button>
                    {groups.map(({ group, items }) => (
                      <div key={group}>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B08A45] mb-1.5">
                          {group}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {items.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => {
                                setMobileMenuOpen(false);
                                onNavigateDepartment(dept, cat.slug);
                              }}
                              className="text-left px-2 py-1.5 rounded-sm bg-[#1C1712] text-xs text-[#E8DCC5]/85 hover:text-[#D6B879] truncate cursor-pointer"
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateSection('galeria');
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium tracking-wider uppercase text-[#E8DCC5] hover:text-[#D6B879] border-b border-[#B08A45]/15 cursor-pointer"
          >
            Galeria Visual
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateCatalog(true);
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium tracking-wider uppercase text-[#D6B879] hover:text-[#F7F1E7] border-b border-[#B08A45]/15 cursor-pointer"
          >
            Ofertas Especiais
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateSection('sobre');
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium tracking-wider uppercase text-[#E8DCC5] hover:text-[#D6B879] border-b border-[#B08A45]/15 cursor-pointer"
          >
            Sobre a Loja
          </button>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="btn-gold-primary w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-sm text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Atendimento WhatsApp</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
