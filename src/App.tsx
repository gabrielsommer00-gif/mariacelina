import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutAndLocationSection } from './components/AboutAndLocationSection';
import { AdminPanel } from './components/AdminPanel';
import { BagDrawer } from './components/BagDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CategoriesSection } from './components/CategoriesSection';
import { CinematicIntro } from './components/CinematicIntro';
import { ContactModal } from './components/ContactModal';
import { DepartmentPage } from './components/DepartmentPage';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OffersSection } from './components/OffersSection';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ProductDetailView } from './components/ProductDetailView';
import type {
  AppRoute,
  BagEntry,
  Category,
  DemoShowcaseImage,
  Department,
  Product,
  StoreSettings,
} from './types';
import { INITIAL_CATALOG_PRODUCTS } from './utils/catalogSeed';
import { INITIAL_DEMO_SHOWCASE_IMAGES } from './utils/demoArchive';
import { DEFAULT_ALL_CATEGORIES } from './utils/departments';

const BAG_STORAGE_KEY = 'bmc_sacola_entries_v2';
const LEGACY_BAG_STORAGE_KEY = 'bmc_sacola_ids_v1';

const FALLBACK_SETTINGS: StoreSettings = {
  storeName: 'Brechó Maria Celina',
  tagline: 'GARIMPO • MODA • ACHADINHOS',
  address: 'Avenida Presidente Kennedy, 3196',
  neighborhood: 'Santa Paula',
  cityState: 'São Caetano do Sul — SP',
  phoneDisplay: '+55 11 98634-7627',
  whatsappNumber: '+55 11 98634-7627',
  instagramUrl: 'https://www.instagram.com/brecho_kennedy_3196/',
  instagramHandle: '@brecho_kennedy_3196',
  hours: 'Horário configurável no painel administrativo',
  aboutText:
    'Cada peça tem uma história. Cada garimpo pode revelar uma nova descoberta. No Brechó Maria Celina, a ideia é encontrar boas oportunidades, renovar o visual e descobrir peças especiais sem gastar muito.',
  logoUrl: '',
};

function parseRouteFromPath(pathname: string, search = ''): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);
  const query = params.get('q') || undefined;

  if (clean === '/admin') return { view: 'admin' };
  if (clean === '/privacidade') return { view: 'privacy' };
  if (clean === '/feminino' || clean.startsWith('/feminino/')) {
    const slug = clean.slice('/feminino'.length).replace(/^\/+/, '');
    return {
      view: 'department',
      department: 'feminino',
      categorySlug: slug ? decodeURIComponent(slug) : undefined,
      onlyOffers: false,
    };
  }
  if (clean === '/masculino' || clean.startsWith('/masculino/')) {
    const slug = clean.slice('/masculino'.length).replace(/^\/+/, '');
    return {
      view: 'department',
      department: 'masculino',
      categorySlug: slug ? decodeURIComponent(slug) : undefined,
      onlyOffers: false,
    };
  }
  if (clean === '/garimpos' || clean === '/busca') {
    return { view: 'catalog', onlyOffers: false, query };
  }
  if (clean === '/ofertas') {
    return { view: 'catalog', onlyOffers: true, query };
  }
  if (clean.startsWith('/peca/')) {
    const productId = decodeURIComponent(clean.slice('/peca/'.length));
    if (productId) return { view: 'product', productId };
  }
  return { view: 'home' };
}

function routeToPath(route: AppRoute): string {
  switch (route.view) {
    case 'admin':
      return '/admin';
    case 'privacy':
      return '/privacidade';
    case 'department':
      return route.categorySlug && route.categorySlug !== 'all'
        ? `/${route.department}/${encodeURIComponent(route.categorySlug)}`
        : `/${route.department}`;
    case 'catalog': {
      const base = route.onlyOffers ? '/ofertas' : route.query ? '/busca' : '/garimpos';
      return route.query ? `${base}?q=${encodeURIComponent(route.query)}` : base;
    }
    case 'product':
      return `/peca/${encodeURIComponent(route.productId)}`;
    case 'home':
    default:
      return '/';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPath(window.location.pathname, window.location.search)
  );
  const [products, setProducts] = useState<Product[]>(INITIAL_CATALOG_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_ALL_CATEGORIES);
  const [demoImages, setDemoImages] = useState<DemoShowcaseImage[]>(INITIAL_DEMO_SHOWCASE_IMAGES);
  const [settings, setSettings] = useState<StoreSettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(() => {
    const initial = parseRouteFromPath(window.location.pathname, window.location.search);
    if (initial.view === 'department' && initial.categorySlug) {
      return initial.categorySlug;
    }
    return 'all';
  });
  const [onlyOffers, setOnlyOffers] = useState(() => {
    const initial = parseRouteFromPath(window.location.pathname, window.location.search);
    return initial.view === 'catalog' && Boolean(initial.onlyOffers);
  });
  const [globalSearchQuery, setGlobalSearchQuery] = useState(() => {
    const initial = parseRouteFromPath(window.location.pathname, window.location.search);
    return initial.view === 'catalog' && initial.query ? initial.query : '';
  });

  const [bagEntries, setBagEntries] = useState<BagEntry[]>(() => {
    try {
      const savedV2 = localStorage.getItem(BAG_STORAGE_KEY);
      if (savedV2) {
        const parsed = JSON.parse(savedV2);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (e): e is BagEntry =>
              Boolean(e) &&
              typeof e.productId === 'string' &&
              typeof e.quantity === 'number' &&
              e.quantity >= 1
          );
        }
      }
      const legacy = localStorage.getItem(LEGACY_BAG_STORAGE_KEY);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((id): id is string => typeof id === 'string')
            .map((productId) => ({ productId, quantity: 1 }));
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  const fetchCatalog = useCallback(async () => {
    setLoadError('');
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Falha ao carregar catálogo');
      const data = (await res.json()) as {
        products: Product[];
        categories: Category[];
        demoImages?: DemoShowcaseImage[];
        settings: StoreSettings;
      };
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.demoImages)) {
        setDemoImages(data.demoImages);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      setLoadError('Não foi possível carregar o catálogo no momento. Tente atualizar a página.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCatalog();
  }, [fetchCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagEntries]);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromPath(window.location.pathname, window.location.search);
      setRoute(next);
      if (next.view === 'department') {
        setSelectedCategorySlug(next.categorySlug || 'all');
        setOnlyOffers(Boolean(next.onlyOffers));
      } else if (next.view === 'catalog') {
        setSelectedCategorySlug(next.categorySlug || 'all');
        setOnlyOffers(Boolean(next.onlyOffers));
        setGlobalSearchQuery(next.query || '');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, scrollTop = true) => {
    const nextPath = routeToPath(nextRoute);
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    if (nextRoute.view === 'department') {
      setSelectedCategorySlug(nextRoute.categorySlug || 'all');
      setOnlyOffers(Boolean(nextRoute.onlyOffers));
    } else if (nextRoute.view === 'catalog') {
      setSelectedCategorySlug(nextRoute.categorySlug || 'all');
      setOnlyOffers(Boolean(nextRoute.onlyOffers));
      setGlobalSearchQuery(nextRoute.query || '');
    } else if (nextRoute.view === 'home') {
      setSelectedCategorySlug('all');
      setOnlyOffers(false);
      setGlobalSearchQuery('');
    }
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const navigateToDepartment = useCallback(
    (department: Department, categorySlug?: string, offers = false) => {
      navigate({
        view: 'department',
        department,
        categorySlug: categorySlug && categorySlug !== 'all' ? categorySlug : undefined,
        onlyOffers: offers,
      });
    },
    [navigate]
  );

  const handleSelectDepartmentCategory = useCallback(
    (slug: string) => {
      setSelectedCategorySlug(slug);
      if (route.view === 'department') {
        const nextRoute: AppRoute = {
          view: 'department',
          department: route.department,
          categorySlug: slug !== 'all' ? slug : undefined,
          onlyOffers,
        };
        const nextPath = routeToPath(nextRoute);
        if (window.location.pathname !== nextPath) {
          window.history.replaceState({}, '', nextPath);
        }
      }
    },
    [route, onlyOffers]
  );

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (route.view !== 'home') {
        navigate({ view: 'home' }, false);
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [route.view, navigate]
  );

  const handleToggleBag = useCallback((product: Product) => {
    if (product.status !== 'Disponível') return;
    setBagEntries((prev) =>
      prev.some((e) => e.productId === product.id)
        ? prev.filter((e) => e.productId !== product.id)
        : [...prev, { productId: product.id, quantity: 1 }]
    );
  }, []);

  const handleUpdateBagQuantity = useCallback((productId: string, quantity: number) => {
    const safeQty = Math.min(Math.max(Math.round(quantity), 1), 20);
    setBagEntries((prev) =>
      prev.map((e) => (e.productId === productId ? { ...e, quantity: safeQty } : e))
    );
  }, []);

  const handleRequestSingleInquiry = useCallback((product: Product) => {
    if (product.status !== 'Disponível') return;
    setBagEntries((prev) =>
      prev.some((e) => e.productId === product.id)
        ? prev
        : [...prev, { productId: product.id, quantity: 1 }]
    );
    setIsBagOpen(true);
  }, []);

  const bagIds = useMemo(() => bagEntries.map((e) => e.productId), [bagEntries]);

  const bagItems = useMemo(() => {
    return bagEntries
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        return product ? { product, quantity: entry.quantity } : null;
      })
      .filter((item): item is { product: Product; quantity: number } => Boolean(item));
  }, [bagEntries, products]);

  if (route.view === 'admin') {
    return (
      <AdminPanel
        onBackToStore={() => navigate({ view: 'home' })}
        onDataChanged={() => void fetchCatalog()}
      />
    );
  }

  const activeNavSection =
    route.view === 'department'
      ? route.department
      : route.view === 'catalog'
        ? onlyOffers
          ? 'ofertas'
          : 'busca'
        : route.view === 'home'
          ? 'inicio'
          : '';

  const currentProduct =
    route.view === 'product'
      ? products.find((p) => p.id === route.productId) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F1E7] text-[#1C1712]">
      <CinematicIntro />
      <Header
        settings={settings}
        categories={categories}
        bagCount={bagItems.length}
        activeSection={activeNavSection}
        onNavigateHome={() => navigate({ view: 'home' })}
        onNavigateDepartment={navigateToDepartment}
        onNavigateCatalog={(offers = false, query = '') => {
          navigate({ view: 'catalog', onlyOffers: offers, query: query || undefined });
        }}
        onNavigateSection={navigateToSection}
        onOpenBag={() => setIsBagOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {loadError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">
          <div className="p-4 rounded-lg bg-[#80613B]/15 border border-[#B08A45]/45 text-sm text-[#493729]">
            {loadError}
          </div>
        </div>
      )}

      {route.view === 'privacy' ? (
        <PrivacyPolicyView settings={settings} onBack={() => navigate({ view: 'home' })} />
      ) : route.view === 'product' ? (
        currentProduct ? (
          <ProductDetailView
            product={currentProduct}
            settings={settings}
            inBag={bagIds.includes(currentProduct.id)}
            onBackToDepartment={(dept) => navigateToDepartment(dept)}
            onToggleBag={handleToggleBag}
            onRequestSingleInquiry={handleRequestSingleInquiry}
          />
        ) : (
          <main className="py-20 px-4 text-center flex-1">
            <h1 className="font-serif text-2xl font-semibold text-[#1C1712] mb-2">
              {loading ? 'Carregando peça...' : 'Peça não encontrada'}
            </h1>
            {!loading && (
              <button
                type="button"
                onClick={() => navigate({ view: 'home' })}
                className="btn-gold-primary mt-4 min-h-[42px] px-5 py-2 rounded-sm text-sm font-semibold cursor-pointer"
              >
                Voltar à página inicial
              </button>
            )}
          </main>
        )
      ) : route.view === 'department' ? (
        <DepartmentPage
          department={route.department}
          products={products}
          categories={categories}
          demoImages={demoImages}
          bagIds={bagIds}
          selectedCategorySlug={selectedCategorySlug}
          onlyOffers={onlyOffers}
          onSelectCategorySlug={handleSelectDepartmentCategory}
          onToggleOnlyOffers={setOnlyOffers}
          onSwitchDepartment={(dept) => navigateToDepartment(dept)}
          onViewDetails={(p) => navigate({ view: 'product', productId: p.id })}
          onToggleBag={handleToggleBag}
        />
      ) : route.view === 'catalog' ? (
        <main className="flex-1">
          <CatalogSection
            products={products}
            categories={categories}
            bagIds={bagIds}
            selectedCategorySlug={selectedCategorySlug}
            onlyOffers={onlyOffers}
            initialSearchQuery={globalSearchQuery}
            isFullCatalogView
            showDepartmentOnCards
            onSelectCategorySlug={setSelectedCategorySlug}
            onToggleOnlyOffers={setOnlyOffers}
            onViewDetails={(p) => navigate({ view: 'product', productId: p.id })}
            onToggleBag={handleToggleBag}
          />
        </main>
      ) : (
        <main className="flex-1">
          <HeroSection
            settings={settings}
            demoImages={demoImages}
            onExploreDepartment={(dept) => navigateToDepartment(dept)}
            onGlobalSearch={(query) =>
              navigate({ view: 'catalog', onlyOffers: false, query: query || undefined })
            }
            onOpenContact={() => setIsContactOpen(true)}
          />

          <CatalogSection
            products={products}
            categories={categories}
            bagIds={bagIds}
            selectedCategorySlug={selectedCategorySlug}
            onlyOffers={onlyOffers}
            showDepartmentOnCards
            onSelectCategorySlug={setSelectedCategorySlug}
            onToggleOnlyOffers={setOnlyOffers}
            onViewDetails={(p) => navigate({ view: 'product', productId: p.id })}
            onToggleBag={handleToggleBag}
            onOpenFullCatalog={() => navigate({ view: 'catalog', onlyOffers: false })}
          />

          <CategoriesSection
            categories={categories}
            products={products}
            demoImages={demoImages}
            onSelectDepartment={navigateToDepartment}
          />

          <GallerySection
            demoImages={demoImages}
            onSelectDepartment={(dept, slug) => navigateToDepartment(dept, slug)}
          />

          <OffersSection
            products={products}
            onViewDetails={(p) => navigate({ view: 'product', productId: p.id })}
            onExploreAllOffers={() => {
              navigate({ view: 'catalog', onlyOffers: true });
            }}
          />

          <AboutAndLocationSection settings={settings} />
        </main>
      )}

      <Footer
        settings={settings}
        onOpenPrivacy={() => navigate({ view: 'privacy' })}
        onOpenAdmin={() => navigate({ view: 'admin' })}
      />

      <MobileBottomNav
        activeTab={
          isBagOpen
            ? 'sacola'
            : isContactOpen
              ? 'contato'
              : route.view === 'department'
                ? route.department
                : 'inicio'
        }
        bagCount={bagItems.length}
        onHome={() => {
          setIsBagOpen(false);
          setIsContactOpen(false);
          navigate({ view: 'home' });
        }}
        onFeminino={() => {
          setIsBagOpen(false);
          setIsContactOpen(false);
          navigateToDepartment('feminino');
        }}
        onMasculino={() => {
          setIsBagOpen(false);
          setIsContactOpen(false);
          navigateToDepartment('masculino');
        }}
        onBag={() => {
          setIsContactOpen(false);
          setIsBagOpen(true);
        }}
        onContact={() => {
          setIsBagOpen(false);
          setIsContactOpen(true);
        }}
      />

      <BagDrawer
        isOpen={isBagOpen}
        items={bagItems}
        settings={settings}
        onClose={() => setIsBagOpen(false)}
        onUpdateQuantity={handleUpdateBagQuantity}
        onRemoveItem={(id) =>
          setBagEntries((prev) => prev.filter((item) => item.productId !== id))
        }
        onClearBag={() => setBagEntries([])}
        onOpenPrivacy={() => {
          setIsBagOpen(false);
          navigate({ view: 'privacy' });
        }}
      />

      <ContactModal
        isOpen={isContactOpen}
        settings={settings}
        onClose={() => setIsContactOpen(false)}
      />
    </div>
  );
}
