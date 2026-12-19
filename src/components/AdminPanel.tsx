import {
  ArrowLeft,
  Camera,
  Check,
  Database,
  Edit3,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type {
  AdminStateResponse,
  Category,
  CategoryGroup,
  Department,
  OrderRequest,
  Product,
  ProductCondition,
  ProductStatus,
  RequestStatus,
  StoreSettings,
} from '../types';
import {
  ALL_PRODUCT_CONDITIONS,
  DEPARTMENT_GROUPS,
  DEPARTMENT_LABELS,
  THRIFT_CONDITIONS,
  groupCategoriesByDepartment,
} from '../utils/departments';
import { compressImageFileToDataUrl, formatBRL, formatDateBR } from '../utils/format';
import { CentralSolicitacoesTab } from './CentralSolicitacoesTab';
import { DemoArchiveAdminTab } from './DemoArchiveAdminTab';
import { SafeImage } from './SafeImage';

interface AdminPanelProps {
  onBackToStore: () => void;
  onDataChanged: () => void;
}

type AdminTab = 'dashboard' | 'products' | 'demoArchive' | 'categories' | 'requests' | 'settings';

const CONDITIONS: ProductCondition[] = THRIFT_CONDITIONS;

const PRODUCT_STATUSES: ProductStatus[] = ['Disponível', 'Reservado', 'Vendido', 'Inativo'];

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToStore, onDataChanged }) => {
  // Token kept strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'loading' | 'env' | 'claimed' | 'unclaimed'>('loading');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [adminData, setAdminData] = useState<AdminStateResponse | null>(null);
  const [loadingState, setLoadingState] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Admin filters
  const [adminProdDeptFilter, setAdminProdDeptFilter] = useState<'all' | Department>('all');
  const [adminProdSearch, setAdminProdSearch] = useState('');
  const [adminCatDeptFilter, setAdminCatDeptFilter] = useState<'all' | Department>('all');

  // Product Form Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [prodDept, setProdDept] = useState<Department>('feminino');
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCatId, setProdCatId] = useState('');
  const [prodSubcategory, setProdSubcategory] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodPromoPrice, setProdPromoPrice] = useState('');
  const [prodSize, setProdSize] = useState('');
  const [prodColor, setProdColor] = useState('');
  const [prodCondition, setProdCondition] = useState<ProductCondition>('Seminovo');
  const [prodStockQty, setProdStockQty] = useState('1');
  const [prodStatus, setProdStatus] = useState<ProductStatus>('Disponível');
  const [prodOffer, setProdOffer] = useState(false);
  const [prodDemo, setProdDemo] = useState(false);
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDept, setNewCategoryDept] = useState<Department>('feminino');
  const [newCategoryGroup, setNewCategoryGroup] = useState<CategoryGroup>('Roupas');
  const [renamingCategoryId, setRenamingCategoryId] = useState<string | null>(null);
  const [renameCategoryValue, setRenameCategoryValue] = useState('');

  // Settings draft state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Delete confirmation
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);

  useEffect(() => {
    void checkAuthStatus();
  }, []);

  async function checkAuthStatus() {
    setAuthMode('loading');
    try {
      const res = await fetch('/api/admin/auth-status');
      const data = (await res.json()) as { mode: 'env' | 'claimed' | 'unclaimed' };
      setAuthMode(data.mode);
    } catch {
      setAuthError('Não foi possível verificar o status de autenticação.');
      setAuthMode('claimed');
    }
  }

  async function loadAdminState(activeToken: string) {
    setLoadingState(true);
    try {
      const res = await fetch('/api/admin/state', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Sessão expirada. Entre novamente.');
        return;
      }
      const data = (await res.json()) as AdminStateResponse;
      setAdminData(data);
      setSettingsDraft(data.settings);
    } catch {
      setFeedback({ type: 'err', text: 'Erro ao carregar dados administrativos.' });
    } finally {
      setLoadingState(false);
    }
  }

  async function handleSetupPassword(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 6) {
      setAuthError('Defina uma senha com pelo menos 6 caracteres.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('As senhas digitadas não conferem.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Erro ao configurar senha.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      await loadAdminState(data.token);
    } catch {
      setAuthError('Erro de conexão com o servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Senha inválida.');
        return;
      }
      setToken(data.token);
      setPasswordInput('');
      await loadAdminState(data.token);
    } catch {
      setAuthError('Erro de conexão com o servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  function showNotice(type: 'ok' | 'err', text: string) {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  }

  function handleChangeProductDept(nextDept: Department) {
    setProdDept(nextDept);
    const matching = (adminData?.categories ?? []).filter((c) => c.department === nextDept);
    if (!matching.some((c) => c.id === prodCatId)) {
      setProdCatId(matching[0]?.id ?? '');
    }
  }

  function openNewProductModal(defaultDept: Department = 'feminino') {
    const firstCat = (adminData?.categories ?? []).find((c) => c.department === defaultDept);
    setEditingProduct(null);
    setProdDept(defaultDept);
    setProdName('');
    setProdDesc('');
    setProdCatId(firstCat?.id ?? adminData?.categories[0]?.id ?? '');
    setProdSubcategory('');
    setProdBrand('');
    setProdPrice('');
    setProdPromoPrice('');
    setProdSize('');
    setProdColor('');
    setProdCondition('Seminovo');
    setProdStockQty('1');
    setProdStatus('Disponível');
    setProdOffer(false);
    setProdDemo(false);
    setProdImages([]);
    setImageUrlInput('');
    setIsProductFormOpen(true);
  }

  function openEditProductModal(product: Product) {
    const dept: Department = product.department === 'masculino' ? 'masculino' : 'feminino';
    setEditingProduct(product);
    setProdDept(dept);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdCatId(product.categoryId);
    setProdSubcategory(product.subcategory ?? '');
    setProdBrand(product.brand ?? '');
    setProdPrice(product.price > 0 ? String(product.price) : '');
    setProdPromoPrice(product.promoPrice ? String(product.promoPrice) : '');
    setProdSize(product.size);
    setProdColor(product.color);
    setProdCondition(product.condition);
    setProdStockQty(String(product.stockQuantity ?? 1));
    setProdStatus(product.status);
    setProdOffer(product.isFeaturedOffer);
    setProdDemo(product.isDemo);
    setProdImages(product.images);
    setImageUrlInput('');
    setIsProductFormOpen(true);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    if (file.size > 6 * 1024 * 1024) {
      showNotice('err', 'Arquivo excede o limite de 6 MB.');
      return;
    }
    setUploadingImage(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        showNotice('err', data.error || 'Erro ao enviar imagem.');
        return;
      }
      setProdImages((prev) => [...prev, data.url!]);
    } catch {
      showNotice('err', 'Falha no envio da imagem.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingProduct(true);
    try {
      const payload = {
        name: prodName.trim(),
        description: prodDesc.trim(),
        department: prodDept,
        categoryId: prodCatId,
        subcategory: prodSubcategory.trim(),
        brand: prodBrand.trim(),
        price: prodPrice.trim() ? Number(prodPrice) : 0,
        promoPrice: prodPromoPrice.trim() ? Number(prodPromoPrice) : null,
        size: prodSize.trim(),
        color: prodColor.trim(),
        condition: prodCondition,
        stockQuantity: prodStockQty.trim() ? Number(prodStockQty) : 1,
        status: prodStatus,
        isFeaturedOffer: prodOffer,
        isDemo: prodDemo,
        images: prodImages,
      };
      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : '/api/admin/products';
      const method = editingProduct ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice('err', data.error || 'Não foi possível salvar a peça.');
        return;
      }

      setIsProductFormOpen(false);
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', editingProduct ? 'Peça atualizada com sucesso.' : 'Peça cadastrada.');
    } catch {
      showNotice('err', 'Erro ao salvar peça.');
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleQuickProductStatus(productId: string, newStatus: ProductStatus) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        showNotice('err', 'Erro ao atualizar disponibilidade.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', `Disponibilidade atualizada para ${newStatus}.`);
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleDeleteProduct(productId: string) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showNotice('err', 'Erro ao excluir peça.');
        return;
      }
      setConfirmDeleteProductId(null);
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Peça excluída do catálogo.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleClearDemoProducts() {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/demo/clear', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showNotice('err', 'Erro ao remover peças exemplo.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Peças demonstrativas removidas.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !newCategoryName.trim()) return;
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          department: newCategoryDept,
          group: newCategoryGroup,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice('err', data.error || 'Erro ao adicionar categoria.');
        return;
      }
      setNewCategoryName('');
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Categoria adicionada ao departamento.');
    } catch {
      showNotice('err', 'Erro ao adicionar categoria.');
    }
  }

  async function handleToggleCategory(cat: Category) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active: !cat.active }),
      });
      if (!res.ok) {
        showNotice('err', 'Erro ao atualizar categoria.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleRenameCategory(catId: string) {
    if (!token || !renameCategoryValue.trim()) return;
    try {
      const res = await fetch(`/api/admin/categories/${catId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: renameCategoryValue.trim() }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice('err', data.error || 'Erro ao renomear categoria.');
        return;
      }
      setRenamingCategoryId(null);
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Categoria renomeada.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleDeleteCategory(catId: string) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/categories/${catId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice('err', data.error || 'Erro ao excluir categoria.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Categoria excluída.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleUpdateRequest(
    reqItem: OrderRequest,
    updates: {
      status?: RequestStatus;
      adminNotes?: string;
      stockNote?: string;
      suggestedProductIds?: string[];
      syncProductStatus?: ProductStatus;
    }
  ) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/requests/${reqItem.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        showNotice('err', 'Erro ao atualizar solicitação.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Solicitação atualizada.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsDraft),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        showNotice('err', data.error || 'Erro ao salvar configurações.');
        return;
      }
      await loadAdminState(token);
      onDataChanged();
      showNotice('ok', 'Configurações da loja atualizadas.');
    } catch {
      showNotice('err', 'Erro de conexão.');
    } finally {
      setSavingSettings(false);
    }
  }

  // Unauthenticated View (Login or First-Run Claim)
  if (!token) {
    return (
      <main className="min-h-[85vh] bg-satin-dark py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-[#F7F1E7] rounded-xl border border-[#B08A45]/50 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#80613B] hover:text-[#1C1712] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#B08A45]" />
              <span>Voltar à loja</span>
            </button>
            <Lock className="w-5 h-5 text-[#B08A45]" />
          </div>

          {authMode === 'loading' ? (
            <p className="text-sm text-[#493729]/80">Verificando acesso...</p>
          ) : authMode === 'unclaimed' ? (
            <form onSubmit={handleSetupPassword} className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-1">
                  Primeiro acesso
                </p>
                <h1 className="font-serif text-2xl font-semibold text-[#1C1712]">
                  Configurar senha administrativa
                </h1>
                <p className="text-xs text-[#493729]/85 mt-1.5 leading-relaxed">
                  Defina a senha de acesso ao painel do Brechó Maria Celina. Ela será protegida
                  com criptografia no servidor.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1712]/85 mb-1">
                  Nova senha (mínimo 6 caracteres)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1712]/85 mb-1">
                  Confirmar senha
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              {authError && (
                <p className="text-xs font-medium text-[#80613B] bg-[#B08A45]/15 border border-[#B08A45]/40 px-3 py-2 rounded-sm">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-gold-primary w-full min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase cursor-pointer"
              >
                {authSubmitting ? 'Salvando...' : 'Salvar senha e entrar'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#80613B] mb-1">
                  Área restrita
                </p>
                <h1 className="font-serif text-2xl font-semibold text-[#1C1712]">
                  Painel Administrativo
                </h1>
                <p className="text-xs text-[#493729]/85 mt-1">
                  Informe a senha para gerenciar peças, categorias, solicitações e configurações.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1712]/85 mb-1">
                  Senha de acesso
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm focus:outline-none focus:border-[#B08A45]"
                />
              </div>

              {authError && (
                <p className="text-xs font-medium text-[#80613B] bg-[#B08A45]/15 border border-[#B08A45]/40 px-3 py-2 rounded-sm">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="btn-gold-primary w-full min-h-[44px] px-5 py-2.5 rounded-sm text-xs sm:text-sm font-semibold tracking-wider uppercase cursor-pointer"
              >
                {authSubmitting ? 'Verificando...' : 'Entrar no painel'}
              </button>
            </form>
          )}
        </div>
      </main>
    );
  }

  const products = adminData?.products ?? [];
  const categories = adminData?.categories ?? [];
  const demoImages = adminData?.demoImages ?? [];
  const requests = adminData?.requests ?? [];

  const totalCount = products.length;
  const availableCount = products.filter((p) => p.status === 'Disponível').length;
  const reservedCount = products.filter((p) => p.status === 'Reservado').length;
  const soldCount = products.filter((p) => p.status === 'Vendido').length;
  const femCount = products.filter((p) => p.department === 'feminino').length;
  const mascCount = products.filter((p) => p.department === 'masculino').length;
  const demoCount = products.filter((p) => p.isDemo).length;
  const realCount = products.filter((p) => !p.isDemo).length;
  const demoVisualCount = demoImages.length;
  const demoVisualPendingCount = demoImages.filter((d) => d.needsConfirmation).length;

  const filteredAdminProducts = products.filter((p) => {
    if (adminProdDeptFilter !== 'all' && p.department !== adminProdDeptFilter) return false;
    const q = adminProdSearch.trim().toLowerCase();
    if (q) {
      const hay = `${p.id} ${p.name} ${p.categoryName} ${p.brand || ''} ${p.size}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredAdminCategories = categories.filter((c) =>
    adminCatDeptFilter === 'all' ? true : c.department === adminCatDeptFilter
  );

  const modalCategoryGroups = groupCategoriesByDepartment(categories, prodDept);
  const modalConditionOptions = CONDITIONS.includes(prodCondition)
    ? CONDITIONS
    : [...CONDITIONS, prodCondition].filter((c) => ALL_PRODUCT_CONDITIONS.includes(c));

  return (
    <main className="min-h-screen bg-[#F7F1E7] text-[#1C1712] pb-16">
      {/* Top Admin Bar */}
      <div className="bg-[#100D0A] text-[#F7F1E7] border-b border-[#B08A45]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D6B879] hover:text-[#F7F1E7] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ver loja</span>
            </button>
            <span aria-hidden="true" className="text-[#B08A45]/45">
              /
            </span>
            <h1 className="font-serif text-lg sm:text-xl font-semibold text-[#F7F1E7]">
              Painel Administrativo — Brechó Maria Celina
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setToken(null);
              setAdminData(null);
            }}
            className="btn-gold-secondary-dark inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
          {(
            [
              { id: 'dashboard', label: 'Resumo', icon: LayoutDashboard },
              { id: 'products', label: `Peças (${totalCount})`, icon: Package },
              {
                id: 'demoArchive',
                label:
                  demoVisualPendingCount > 0
                    ? `Acervo Demonstrativo (${demoVisualCount} · ${demoVisualPendingCount} confirmar)`
                    : `Acervo Demonstrativo (${demoVisualCount})`,
                icon: Camera,
              },
              { id: 'categories', label: `Categorias (${categories.length})`, icon: FolderKanban },
              { id: 'requests', label: `Central de Solicitações (${requests.length})`, icon: ShoppingBag },
              { id: 'settings', label: 'Configurações', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#D6B879] text-[#D6B879]'
                    : 'border-transparent text-[#E8DCC5]/70 hover:text-[#F7F1E7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {feedback && (
          <div
            className={`px-4 py-3 rounded-lg text-sm font-medium border ${
              feedback.type === 'ok'
                ? 'bg-[#E8DCC5]/75 border-[#B08A45]/50 text-[#1C1712]'
                : 'bg-[#80613B]/15 border-[#B08A45]/60 text-[#493729]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {loadingState && !adminData ? (
          <p className="text-sm text-[#493729]/75">Carregando dados da loja...</p>
        ) : null}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total cadastrado', value: totalCount, sub: `${realCount} reais · ${demoCount} exemplos` },
                { label: 'Moda Feminina', value: femCount, sub: 'Peças femininas' },
                { label: 'Moda Masculina', value: mascCount, sub: 'Peças masculinas' },
                { label: 'Disponíveis', value: availableCount, sub: 'Ativas na vitrine' },
                { label: 'Reservadas', value: reservedCount, sub: 'Em atendimento' },
                { label: 'Solicitações', value: requests.length, sub: `${soldCount} vendidas` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-5 rounded-xl bg-[#FCF9F4] border border-[#80613B]/30"
                >
                  <p className="text-xs font-medium text-[#493729]/75">{stat.label}</p>
                  <p className="font-serif text-3xl font-semibold text-[#1C1712] mt-1 tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs text-[#80613B] mt-1">{stat.sub}</p>
                </div>
              ))}
            </div>

            {demoCount > 0 && (
              <div className="p-5 rounded-xl bg-[#E8DCC5]/70 border border-[#B08A45]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#1C1712]">
                    Peças demonstrativas ativas ({demoCount})
                  </h2>
                  <p className="text-xs sm:text-sm text-[#493729]/85 mt-0.5">
                    As peças marcadas como EXEMPLO servem para demonstração inicial e ficam
                    identificadas na loja. Quando cadastrar suas peças reais, você pode removê-las
                    com um clique.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearDemoProducts}
                  className="btn-gold-primary min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Remover todas as peças exemplo
                </button>
              </div>
            )}

            {demoVisualPendingCount > 0 && (
              <div className="p-5 rounded-xl bg-[#E8DCC5]/70 border border-[#B08A45]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#1C1712]">
                    {demoVisualPendingCount} fotografias demonstrativas aguardando confirmação
                  </h2>
                  <p className="text-xs sm:text-sm text-[#493729]/85 mt-0.5">
                    Algumas fotos reais das araras possuem mais de uma peça ou estilo unissex.
                    Confirme ou ajuste o departamento e a categoria no Acervo Visual Demonstrativo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('demoArchive')}
                  className="btn-gold-primary min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Revisar fotografias ({demoVisualPendingCount})
                </button>
              </div>
            )}

            <div className="p-5 rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#1C1712]">
                  Ações rápidas
                </h2>
                <p className="text-xs text-[#493729]/80 mt-0.5">
                  Cadastre peças em Moda Feminina ou Moda Masculina ou gerencie o acervo visual e pedidos recebidos.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    openNewProductModal('feminino');
                  }}
                  className="btn-gold-primary inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nova peça Feminina</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('products');
                    openNewProductModal('masculino');
                  }}
                  className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#B08A45]" />
                  <span>Nova peça Masculina</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('demoArchive')}
                  className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-[#B08A45]" />
                  <span>Acervo Visual ({demoVisualCount})</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DEMONSTRATIVE VISUAL ARCHIVE TAB */}
        {activeTab === 'demoArchive' && token && (
          <DemoArchiveAdminTab
            token={token}
            demoImages={demoImages}
            categories={categories}
            onRefresh={async () => {
              await loadAdminState(token);
              onDataChanged();
            }}
            onNotify={showNotice}
          />
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1712]">
                  Catálogo de Peças
                </h2>
                <p className="text-xs text-[#493729]/80">
                  Classifique por departamento (Feminino / Masculino), categoria, marca, estado e estoque.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  openNewProductModal(
                    adminProdDeptFilter === 'masculino' ? 'masculino' : 'feminino'
                  )
                }
                className="btn-gold-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-sm text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nova peça</span>
              </button>
            </div>

            {/* Department Filter + Quick Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FCF9F4] p-3.5 rounded-xl border border-[#80613B]/25">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `Todos (${totalCount})` },
                    { id: 'feminino', label: `Feminino (${femCount})` },
                    { id: 'masculino', label: `Masculino (${mascCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdminProdDeptFilter(tab.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer border ${
                      adminProdDeptFilter === tab.id
                        ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                        : 'bg-[#F7F1E7] text-[#493729] border-[#80613B]/25 hover:border-[#B08A45]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={adminProdSearch}
                onChange={(e) => setAdminProdSearch(e.target.value)}
                placeholder="Buscar por nome, ID, marca ou categoria..."
                className="sm:w-72 min-h-[36px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/30 text-xs focus:outline-none focus:border-[#B08A45]"
              />
            </div>

            <div className="bg-[#FCF9F4] rounded-xl border border-[#80613B]/30 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#80613B]/25 text-xs uppercase tracking-wider text-[#80613B]">
                    <th className="py-3.5 px-4">Peça</th>
                    <th className="py-3.5 px-3">ID</th>
                    <th className="py-3.5 px-3">Depto / Categoria</th>
                    <th className="py-3.5 px-3">Preço</th>
                    <th className="py-3.5 px-3">Disponibilidade</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#80613B]/15 text-sm">
                  {filteredAdminProducts.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#E8DCC5]/25">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#EDE3D1] shrink-0">
                            <SafeImage
                              src={prod.images[0]}
                              alt={prod.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#1C1712] line-clamp-1">{prod.name}</p>
                            <p className="text-xs text-[#493729]/70">
                              {prod.condition}
                              {prod.brand ? ` · ${prod.brand}` : ''}
                              {prod.isDemo ? ' · EXEMPLO' : ''}
                              {prod.isFeaturedOffer ? ' · Oferta' : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs tabular-nums text-[#493729]/80">
                        {prod.id}
                      </td>
                      <td className="py-3 px-3 text-xs text-[#1C1712]/85">
                        <span className="font-semibold text-[#80613B] uppercase">
                          {DEPARTMENT_LABELS[prod.department]?.short ?? 'Feminino'}
                        </span>
                        {' · '}
                        {prod.categoryName}
                        {prod.size ? ` · Tam. ${prod.size}` : ''}
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        {prod.price > 0 ? (
                          prod.promoPrice ? (
                            <div>
                              <span className="font-semibold text-[#80613B] block">
                                {formatBRL(prod.promoPrice)}
                              </span>
                              <span className="text-xs line-through text-[#493729]/45">
                                {formatBRL(prod.price)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-semibold text-[#1C1712]">
                              {formatBRL(prod.price)}
                            </span>
                          )
                        ) : (
                          <span className="text-xs font-semibold text-[#80613B]">
                            Sob consulta
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          aria-label={`Status de ${prod.name}`}
                          value={prod.status}
                          onChange={(e) =>
                            handleQuickProductStatus(prod.id, e.target.value as ProductStatus)
                          }
                          className="min-h-[36px] px-2.5 py-1 rounded-sm border border-[#80613B]/35 bg-[#F7F1E7] text-xs font-medium cursor-pointer"
                        >
                          {PRODUCT_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(prod)}
                            aria-label={`Editar ${prod.name}`}
                            className="p-2 rounded-sm hover:bg-[#E8DCC5] text-[#80613B] cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {confirmDeleteProductId === prod.id ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="px-2.5 py-1 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45] text-xs font-semibold cursor-pointer"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProductId(prod.id)}
                              aria-label={`Excluir ${prod.name}`}
                              className="p-2 rounded-sm hover:bg-[#80613B]/15 text-[#80613B] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredAdminProducts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-[#493729]/70">
                        Nenhuma peça encontrada nesse filtro.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="space-y-5 max-w-4xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1712]">
                  Categorias por Departamento
                </h2>
                <p className="text-xs sm:text-sm text-[#493729]/80 mt-1">
                  Gerencie as categorias exclusivas de Moda Feminina e Moda Masculina.
                </p>
              </div>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'all', label: `Todas (${categories.length})` },
                    { id: 'feminino', label: 'Feminino' },
                    { id: 'masculino', label: 'Masculino' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setAdminCatDeptFilter(f.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-sm text-xs font-semibold border cursor-pointer ${
                      adminCatDeptFilter === f.id
                        ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                        : 'bg-[#FCF9F4] text-[#493729] border-[#80613B]/25'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddCategory}
              className="p-4 rounded-xl bg-[#FCF9F4] border border-[#80613B]/30 grid grid-cols-1 sm:grid-cols-12 gap-2.5"
            >
              <div className="sm:col-span-3">
                <select
                  aria-label="Departamento da nova categoria"
                  value={newCategoryDept}
                  onChange={(e) => {
                    const dept = e.target.value as Department;
                    setNewCategoryDept(dept);
                    setNewCategoryGroup(DEPARTMENT_GROUPS[dept][0]);
                  }}
                  className="w-full min-h-[42px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm"
                >
                  <option value="feminino">Feminino</option>
                  <option value="masculino">Masculino</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <select
                  aria-label="Grupo da nova categoria"
                  value={newCategoryGroup}
                  onChange={(e) => setNewCategoryGroup(e.target.value as CategoryGroup)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs sm:text-sm"
                >
                  {DEPARTMENT_GROUPS[newCategoryDept].map((grp) => (
                    <option key={grp} value={grp}>
                      {grp}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nome da nova categoria..."
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm focus:outline-none focus:border-[#B08A45]"
                />
              </div>
              <button
                type="submit"
                className="sm:col-span-2 btn-gold-primary min-h-[42px] px-4 py-2 rounded-sm text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Adicionar
              </button>
            </form>

            <div className="bg-[#FCF9F4] rounded-xl border border-[#80613B]/30 divide-y divide-[#80613B]/20">
              {filteredAdminCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {renamingCategoryId === cat.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={renameCategoryValue}
                          onChange={(e) => setRenameCategoryValue(e.target.value)}
                          className="min-h-[36px] px-2.5 py-1 rounded-sm bg-[#F7F1E7] border border-[#B08A45] text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameCategory(cat.id)}
                          className="btn-gold-primary px-3 py-1 rounded-sm text-xs font-semibold cursor-pointer"
                        >
                          Salvar
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium text-[#1C1712]">{cat.name}</p>
                        <p className="text-xs text-[#493729]/75">
                          <span className="font-semibold text-[#80613B]">
                            {DEPARTMENT_LABELS[cat.department]?.short ?? 'Feminino'}
                          </span>
                          {' · '}
                          {cat.group}
                          {' · '}
                          {cat.active ? 'Visível na loja' : 'Oculta na loja'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingCategoryId(cat.id);
                        setRenameCategoryValue(cat.name);
                      }}
                      className="btn-gold-secondary-light px-3 py-1.5 rounded-sm text-xs font-medium cursor-pointer"
                    >
                      Renomear
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className={`px-3 py-1.5 rounded-sm text-xs font-semibold cursor-pointer ${
                        cat.active
                          ? 'bg-[#1C1712] text-[#D6B879] border border-[#B08A45]'
                          : 'bg-[#EDE3D1] text-[#493729]'
                      }`}
                    >
                      {cat.active ? 'Ativa' : 'Inativa'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id)}
                      aria-label={`Excluir categoria ${cat.name}`}
                      className="p-2 text-[#80613B] hover:bg-[#80613B]/15 rounded-sm cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CENTRAL DE SOLICITAÇÕES TAB */}
        {activeTab === 'requests' && adminData && (
          <CentralSolicitacoesTab
            requests={requests}
            products={products}
            settings={adminData.settings}
            onUpdateRequest={handleUpdateRequest}
          />
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && settingsDraft && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSaveSettings}
              className="lg:col-span-7 bg-[#FCF9F4] rounded-xl border border-[#80613B]/30 p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#1C1712]">
                Configurações da Loja
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Nome da loja</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.storeName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, storeName: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assinatura / Slogan</label>
                  <input
                    type="text"
                    value={settingsDraft.tagline}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    WhatsApp oficial (DDD + número)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                    }
                    placeholder="Ex.: 11999999999"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Telefone exibido</label>
                  <input
                    type="text"
                    value={settingsDraft.phoneDisplay}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, phoneDisplay: e.target.value })
                    }
                    placeholder="(11) ..."
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Endereço</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Horário de funcionamento</label>
                  <input
                    type="text"
                    value={settingsDraft.hours}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, hours: e.target.value })}
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">URL do Instagram</label>
                  <input
                    type="url"
                    value={settingsDraft.instagramUrl}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Perfil (@handle)</label>
                  <input
                    type="text"
                    value={settingsDraft.instagramHandle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, instagramHandle: e.target.value })
                    }
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  URL da logomarca customizada (deixe vazio para usar a logomarca oficial Maria Celina)
                </label>
                <input
                  type="text"
                  value={settingsDraft.logoUrl}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })}
                  placeholder="/uploads/... ou https://..."
                  className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Texto institucional (Sobre)</label>
                <textarea
                  rows={4}
                  required
                  value={settingsDraft.aboutText}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, aboutText: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="btn-gold-primary min-h-[44px] px-6 py-2.5 rounded-sm text-sm font-semibold cursor-pointer"
              >
                {savingSettings ? 'Salvando...' : 'Salvar configurações'}
              </button>
            </form>

            {/* Architecture & Firebase Readiness Panel */}
            <aside className="lg:col-span-5 bg-[#E8DCC5]/65 rounded-xl border border-[#80613B]/35 p-6 space-y-4 text-sm">
              <div className="flex items-center gap-2 text-[#1C1712]">
                <Database className="w-5 h-5 text-[#B08A45]" />
                <h3 className="font-serif text-xl font-semibold">
                  Arquitetura de Dados &amp; Nuvem
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#493729]/85 leading-relaxed">
                O sistema já opera com <strong>persistência real no servidor Express</strong>{' '}
                (catálogo, categorias, uploads de fotos e solicitações), mantendo seus dados entre
                recarregamentos sem chaves expostas no frontend.
              </p>
              <div className="p-3.5 rounded-lg bg-[#FCF9F4] border border-[#80613B]/25 space-y-1.5 text-xs text-[#493729]/85">
                <p className="font-semibold text-[#1C1712]">
                  Preparação para Firebase (Firestore + Storage + Auth)
                </p>
                <p>
                  Para escalar para nuvem externa sem cobranças iniciais (plano Spark), resta
                  apenas autorizar o provisionamento do projeto Firebase nas configurações do
                  ambiente e conectar as coleções{' '}
                  <code className="font-mono">products</code>,{' '}
                  <code className="font-mono">categories</code>,{' '}
                  <code className="font-mono">requests</code> e{' '}
                  <code className="font-mono">settings</code>.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>

      {/* Product Create/Edit Modal */}
      {isProductFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#100D0A]/65 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={editingProduct ? 'Editar peça' : 'Cadastrar nova peça'}
        >
          <div className="w-full max-w-2xl bg-[#F7F1E7] rounded-xl border border-[#B08A45]/45 shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#100D0A] border-b border-[#B08A45]/40 flex items-center justify-between text-[#F7F1E7]">
              <h2 className="font-serif text-xl font-semibold text-[#D6B879]">
                {editingProduct ? `Editar peça (${editingProduct.id})` : 'Cadastrar nova peça'}
              </h2>
              <button
                type="button"
                onClick={() => setIsProductFormOpen(false)}
                className="text-sm font-medium text-[#E8DCC5]/80 hover:text-[#D6B879] cursor-pointer"
              >
                Fechar
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. SELECIONE O DEPARTAMENTO (FIRST!) */}
                <div className="sm:col-span-2 p-3.5 rounded-lg bg-[#E8DCC5]/55 border border-[#B08A45]/40">
                  <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#80613B] mb-2">
                    Selecione o Departamento *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['feminino', 'masculino'] as Department[]).map((dept) => {
                      const active = prodDept === dept;
                      return (
                        <button
                          key={dept}
                          type="button"
                          onClick={() => handleChangeProductDept(dept)}
                          className={`min-h-[42px] px-4 py-2 rounded-sm text-xs sm:text-sm font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                              : 'bg-[#FCF9F4] text-[#493729] border-[#80613B]/30 hover:border-[#B08A45]'
                          }`}
                        >
                          {DEPARTMENT_LABELS[dept].title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">Nome da peça *</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Ex.: Jaqueta Jeans Oversized Vintage"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Categoria ({DEPARTMENT_LABELS[prodDept].short}) *
                  </label>
                  <select
                    required
                    value={prodCatId}
                    onChange={(e) => setProdCatId(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  >
                    {modalCategoryGroups.map(({ group, items }) => (
                      <optgroup key={group} label={group}>
                        {items.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Subcategoria (opcional)</label>
                  <input
                    type="text"
                    value={prodSubcategory}
                    onChange={(e) => setProdSubcategory(e.target.value)}
                    placeholder="Ex.: Midi, Alfaiataria, Manga longa"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Marca (opcional)</label>
                  <input
                    type="text"
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    placeholder="Ex.: Farm, Zara, Reserva, Vintage"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Tamanho (opcional)</label>
                  <input
                    type="text"
                    value={prodSize}
                    onChange={(e) => setProdSize(e.target.value)}
                    placeholder="Ex.: P, M, G, 40, Único (opcional)"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Preço (R$ — deixe vazio para Sob consulta)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="0 = Valor sob consulta"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Preço promocional opcional (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={prodPromoPrice}
                    onChange={(e) => setProdPromoPrice(e.target.value)}
                    placeholder="Deixe vazio se não houver"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Cor (opcional)</label>
                  <input
                    type="text"
                    value={prodColor}
                    onChange={(e) => setProdColor(e.target.value)}
                    placeholder="Ex.: Preto, Dourado Champagne"
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Estado de conservação</label>
                  <select
                    value={prodCondition}
                    onChange={(e) => setProdCondition(e.target.value as ProductCondition)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  >
                    {modalConditionOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Estoque disponível (un.)</label>
                  <input
                    type="number"
                    min="0"
                    max="999"
                    value={prodStockQty}
                    onChange={(e) => setProdStockQty(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Disponibilidade</label>
                  <select
                    value={prodStatus}
                    onChange={(e) => setProdStatus(e.target.value as ProductStatus)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  >
                    {PRODUCT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col justify-center gap-2 pt-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodOffer}
                      onChange={(e) => setProdOffer(e.target.checked)}
                      className="accent-[#B08A45] w-4 h-4"
                    />
                    <span>Destacar em Ofertas e Achadinhos</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prodDemo}
                      onChange={(e) => setProdDemo(e.target.checked)}
                      className="accent-[#1C1712] w-4 h-4"
                    />
                    <span>Identificar como Peça Exemplo (demonstrativa)</span>
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium mb-1">Descrição</label>
                  <textarea
                    rows={3}
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    placeholder="Tecido, caimento, detalhes e medidas aproximadas..."
                    className="w-full px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-sm"
                  />
                </div>

                {/* Photos Upload + URL */}
                <div className="sm:col-span-2 space-y-2.5">
                  <label className="block text-xs font-medium">Fotografias da peça</label>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45] text-xs font-semibold hover:bg-[#100D0A] cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>{uploadingImage ? 'Enviando...' : 'Enviar foto do dispositivo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>

                    <div className="flex-1 flex gap-2 min-w-[220px]">
                      <input
                        type="text"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        placeholder="Ou cole a URL da imagem (https://...)"
                        className="flex-1 min-h-[40px] px-3 py-2 rounded-sm bg-[#FCF9F4] border border-[#80613B]/35 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (imageUrlInput.trim()) {
                            setProdImages((prev) => [...prev, imageUrlInput.trim()]);
                            setImageUrlInput('');
                          }
                        }}
                        className="btn-gold-secondary-light px-3 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                      >
                        Incluir
                      </button>
                    </div>
                  </div>

                  {prodImages.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {prodImages.map((img, i) => (
                        <div
                          key={`${img}-${i}`}
                          className="relative w-20 h-20 rounded-sm overflow-hidden border border-[#80613B]/35"
                        >
                          <SafeImage src={img} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setProdImages((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            aria-label="Remover foto"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#100D0A]/85 text-[#D6B879] text-[10px] flex items-center justify-center cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#80613B]/25 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductFormOpen(false)}
                  className="btn-gold-secondary-light min-h-[42px] px-4 py-2 rounded-sm text-sm font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="btn-gold-primary inline-flex items-center gap-2 min-h-[42px] px-5 py-2 rounded-sm text-sm font-semibold cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{savingProduct ? 'Salvando...' : 'Salvar peça'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
