import {
  AlertCircle,
  Camera,
  Check,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import type {
  Category,
  DemoImagePlacement,
  DemoShowcaseImage,
  Department,
} from '../types';
import { DEPARTMENT_LABELS, groupCategoriesByDepartment } from '../utils/departments';
import { SafeImage } from './SafeImage';

interface DemoArchiveAdminTabProps {
  token: string;
  demoImages: DemoShowcaseImage[];
  categories: Category[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'ok' | 'err', text: string) => void;
}

const PLACEMENT_OPTIONS: Array<{ id: DemoImagePlacement; label: string }> = [
  { id: 'category_showcase', label: 'Vitrine de Categorias' },
  { id: 'department_showcase', label: 'Vitrine do Departamento' },
  { id: 'department_banner', label: 'Banner Principal' },
];

export const DemoArchiveAdminTab: React.FC<DemoArchiveAdminTabProps> = ({
  token,
  demoImages,
  categories,
  onRefresh,
  onNotify,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | Department>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editTitleDraft, setEditTitleDraft] = useState('');
  const [editNotesDraft, setEditNotesDraft] = useState('');

  // New photo upload & optional AI classification state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newDept, setNewDept] = useState<Department>('feminino');
  const [newCatId, setNewCatId] = useState<string>(
    () => categories.find((c) => c.department === 'feminino')?.id ?? ''
  );
  const [newTitle, setNewTitle] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newPlacements, setNewPlacements] = useState<DemoImagePlacement[]>([
    'category_showcase',
    'department_showcase',
  ]);
  const [newNeedsConfirmation, setNewNeedsConfirmation] = useState(false);
  const [newConfirmationReason, setNewConfirmationReason] = useState('');
  const [uploadingNew, setUploadingNew] = useState(false);
  const [analyzingAi, setAnalyzingAi] = useState(false);
  const [savingNew, setSavingNew] = useState(false);

  const pendingCount = useMemo(
    () => demoImages.filter((d) => d.needsConfirmation).length,
    [demoImages]
  );
  const femCount = useMemo(
    () => demoImages.filter((d) => d.department === 'feminino').length,
    [demoImages]
  );
  const mascCount = useMemo(
    () => demoImages.filter((d) => d.department === 'masculino').length,
    [demoImages]
  );

  const filteredImages = useMemo(() => {
    return demoImages.filter((img) => {
      if (filter === 'pending') return img.needsConfirmation;
      if (filter === 'feminino' || filter === 'masculino') return img.department === filter;
      return true;
    });
  }, [demoImages, filter]);

  const newCatGroups = useMemo(
    () => groupCategoriesByDepartment(categories, newDept),
    [categories, newDept]
  );

  async function uploadImageFile(file: File): Promise<string | null> {
    if (file.size > 3 * 1024 * 1024) {
      onNotify('err', 'Arquivo excede o limite de 3 MB.');
      return null;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
      reader.readAsDataURL(file);
    });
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
      onNotify('err', data.error || 'Erro ao enviar fotografia.');
      return null;
    }
    return data.url;
  }

  async function handlePatchDemoImage(
    id: string,
    payload: Partial<DemoShowcaseImage>,
    successMsg?: string
  ) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/demo-images/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify('err', data.error || 'Não foi possível atualizar a imagem demonstrativa.');
        return;
      }
      await onRefresh();
      if (successMsg) onNotify('ok', successMsg);
    } catch {
      onNotify('err', 'Erro de conexão ao atualizar imagem demonstrativa.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplacePhoto(item: DemoShowcaseImage, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusyId(item.id);
    try {
      const url = await uploadImageFile(file);
      if (url) {
        await handlePatchDemoImage(item.id, { imageUrl: url }, 'Fotografia substituída com sucesso.');
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteDemoImage(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/demo-images/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        onNotify('err', 'Erro ao excluir imagem demonstrativa.');
        return;
      }
      setConfirmDeleteId(null);
      await onRefresh();
      onNotify('ok', 'Imagem demonstrativa removida do acervo.');
    } catch {
      onNotify('err', 'Erro de conexão ao excluir imagem.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleNewFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingNew(true);
    try {
      const url = await uploadImageFile(file);
      if (url) {
        setNewImageUrl(url);
        onNotify('ok', 'Fotografia enviada. Você pode usar a análise por IA ou escolher a categoria.');
      }
    } finally {
      setUploadingNew(false);
    }
  }

  async function handleAnalyzeWithAi() {
    if (!newImageUrl.trim()) {
      onNotify('err', 'Envie ou informe uma imagem antes de analisar.');
      return;
    }
    setAnalyzingAi(true);
    try {
      const res = await fetch('/api/admin/demo-images/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ imageUrl: newImageUrl.trim() }),
      });
      const data = (await res.json()) as {
        department?: Department;
        categoryId?: string;
        title?: string;
        visualNotes?: string;
        needsConfirmation?: boolean;
        confirmationReason?: string;
        error?: string;
      };
      if (!res.ok) {
        onNotify('err', data.error || 'Não foi possível analisar a imagem.');
        return;
      }
      if (data.department === 'feminino' || data.department === 'masculino') {
        setNewDept(data.department);
      }
      if (data.categoryId) {
        setNewCatId(data.categoryId);
      }
      if (data.title) setNewTitle(data.title);
      if (data.visualNotes) setNewNotes(data.visualNotes);
      setNewNeedsConfirmation(Boolean(data.needsConfirmation));
      setNewConfirmationReason(data.confirmationReason || '');
      onNotify(
        'ok',
        data.needsConfirmation
          ? 'Sugestão gerada com pedido de confirmação — revise antes de salvar.'
          : 'Fotografia classificada automaticamente. Confira os campos abaixo.'
      );
    } catch {
      onNotify('err', 'Erro ao solicitar análise automática.');
    } finally {
      setAnalyzingAi(false);
    }
  }

  async function handleSaveNewDemoImage(e: React.FormEvent) {
    e.preventDefault();
    if (!newImageUrl.trim() || !newCatId) {
      onNotify('err', 'Informe a fotografia e a categoria.');
      return;
    }
    setSavingNew(true);
    try {
      const res = await fetch('/api/admin/demo-images', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          imageUrl: newImageUrl.trim(),
          department: newDept,
          categoryId: newCatId,
          title: newTitle.trim(),
          visualNotes: newNotes.trim(),
          placements: newPlacements,
          needsConfirmation: newNeedsConfirmation,
          confirmationReason: newConfirmationReason.trim(),
          active: true,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        onNotify('err', data.error || 'Erro ao adicionar fotografia ao acervo demonstrativo.');
        return;
      }
      setIsAddOpen(false);
      setNewImageUrl('');
      setNewTitle('');
      setNewNotes('');
      setNewNeedsConfirmation(false);
      setNewConfirmationReason('');
      await onRefresh();
      onNotify('ok', 'Fotografia adicionada ao Acervo Visual Demonstrativo.');
    } catch {
      onNotify('err', 'Erro de conexão ao salvar.');
    } finally {
      setSavingNew(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + Strict Non-Commercial Notice */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#80613B] mb-1">
            IMAGEM DEMONSTRATIVA — NÃO COMERCIALIZÁVEL
          </p>
          <h2 className="font-serif text-2xl font-semibold text-[#1C1712]">
            Acervo de Imagens Demonstrativas
          </h2>
          <p className="text-xs sm:text-sm text-[#493729]/80 mt-1 max-w-2xl">
            Estas fotografias ilustram exclusivamente as vitrines, banners e categorias de Moda
            Feminina e Moda Masculina. Nenhuma delas possui preço, estoque, sacola ou checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen((prev) => !prev)}
          className="btn-gold-primary inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-sm text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isAddOpen ? 'Fechar envio' : 'Nova fotografia demonstrativa'}</span>
        </button>
      </div>

      {/* Add New Demonstrative Image Panel */}
      {isAddOpen && (
        <form
          onSubmit={handleSaveNewDemoImage}
          className="p-5 sm:p-6 rounded-xl bg-[#FCF9F4] border border-[#B08A45]/45 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#80613B]/20">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#1C1712]">
                Adicionar fotografia ao acervo visual
              </h3>
              <p className="text-xs text-[#493729]/75">
                Classificação estrita como imagem ilustrativa de categoria (não cria produto).
              </p>
            </div>
            {newImageUrl && (
              <button
                type="button"
                onClick={handleAnalyzeWithAi}
                disabled={analyzingAi}
                className="btn-gold-secondary-light inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-sm text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B08A45]" />
                <span>{analyzingAi ? 'Analisando foto...' : 'Analisar fotografia com IA'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-4 space-y-2.5">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EDE3D1] border border-[#80613B]/30">
                {newImageUrl ? (
                  <SafeImage src={newImageUrl} alt="Prévia" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-[#80613B]">
                    <Camera className="w-8 h-8 mb-1.5 opacity-60" />
                    <span className="text-xs">Selecione uma fotografia real</span>
                  </div>
                )}
              </div>

              <label className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-3 py-2 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45] text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{uploadingNew ? 'Enviando...' : 'Enviar do dispositivo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleNewFileUpload}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Ou caminho/URL da imagem..."
                className="w-full min-h-[38px] px-3 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs"
              />
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Departamento *</label>
                <select
                  value={newDept}
                  onChange={(e) => {
                    const dept = e.target.value as Department;
                    setNewDept(dept);
                    const first = categories.find((c) => c.department === dept);
                    if (first) setNewCatId(first.id);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                >
                  <option value="feminino">Moda Feminina</option>
                  <option value="masculino">Moda Masculina</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Categoria associada *</label>
                <select
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                >
                  {newCatGroups.map(({ group, items }) => (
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

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">Título descritivo *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Vestidos fluidos em exposição na vitrine"
                  className="w-full min-h-[40px] px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium mb-1">
                  Características visuais observadas
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Descrição visual das peças na fotografia..."
                  className="w-full px-3 py-2 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs font-medium mb-1.5">Onde exibir no site:</p>
                <div className="flex flex-wrap gap-3">
                  {PLACEMENT_OPTIONS.map((opt) => {
                    const checked = newPlacements.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className="inline-flex items-center gap-1.5 text-xs cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setNewPlacements((prev) =>
                              checked ? prev.filter((p) => p !== opt.id) : [...prev, opt.id]
                            )
                          }
                          className="accent-[#B08A45]"
                        />
                        <span>{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="btn-gold-secondary-light min-h-[40px] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="btn-gold-primary min-h-[40px] px-5 py-2 rounded-sm text-xs font-semibold cursor-pointer"
                >
                  {savingNew ? 'Salvando...' : 'Salvar imagem demonstrativa'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FCF9F4] p-3.5 rounded-xl border border-[#80613B]/25">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Todas (${demoImages.length})` },
              { id: 'pending', label: `Aguardando confirmação (${pendingCount})` },
              { id: 'feminino', label: `Feminino (${femCount})` },
              { id: 'masculino', label: `Masculino (${mascCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-sm text-xs font-semibold transition-colors cursor-pointer border ${
                filter === tab.id
                  ? 'bg-[#1C1712] text-[#D6B879] border-[#B08A45]'
                  : 'bg-[#F7F1E7] text-[#493729] border-[#80613B]/25 hover:border-[#B08A45]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#493729]/75">
          Exibindo {filteredImages.length} de {demoImages.length} fotografias
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredImages.map((item) => {
          const deptCategories = groupCategoriesByDepartment(categories, item.department);
          const isBusy = busyId === item.id;

          return (
            <article
              key={item.id}
              className={`rounded-xl bg-[#FCF9F4] border overflow-hidden flex flex-col shadow-xs ${
                item.needsConfirmation
                  ? 'border-[#B08A45] ring-1 ring-[#B08A45]/35'
                  : 'border-[#80613B]/30'
              }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                {/* Image Preview + Replace Upload */}
                <div className="sm:col-span-5 bg-[#EDE3D1] flex flex-col justify-between">
                  <div className="aspect-[4/3] sm:aspect-auto sm:flex-1 relative overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2.5 bg-[#100D0A] text-[#E8DCC5] flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#D6B879]">{item.id}</span>
                    <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D6B879] hover:text-[#F7F1E7] cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>Trocar foto</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handleReplacePhoto(item, e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Metadata & Reclassification Controls */}
                <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#80613B]">
                        Não comercializável · {DEPARTMENT_LABELS[item.department].short}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handlePatchDemoImage(
                            item.id,
                            { active: !item.active },
                            item.active
                              ? 'Imagem ocultada da vitrine.'
                              : 'Imagem reativada na vitrine.'
                          )
                        }
                        className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                          item.active ? 'text-[#1C1712]' : 'text-[#493729]/55'
                        }`}
                      >
                        {item.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{item.active ? 'Ativa no site' : 'Oculta'}</span>
                      </button>
                    </div>

                    {item.needsConfirmation && (
                      <div className="p-2.5 rounded-lg bg-[#E8DCC5]/80 border border-[#B08A45]/50 text-xs text-[#1C1712] space-y-1.5">
                        <p className="inline-flex items-center gap-1.5 font-semibold text-[#80613B]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Aguardando sua confirmação</span>
                        </p>
                        {item.confirmationReason && (
                          <p className="text-[11px] text-[#493729] leading-snug">
                            {item.confirmationReason}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handlePatchDemoImage(
                              item.id,
                              { needsConfirmation: false },
                              'Classificação confirmada.'
                            )
                          }
                          className="btn-gold-primary inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Confirmar departamento e categoria</span>
                        </button>
                      </div>
                    )}

                    {/* Title & Visual Notes */}
                    {editingTextId === item.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editTitleDraft}
                          onChange={(e) => setEditTitleDraft(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#B08A45] text-xs font-medium"
                        />
                        <textarea
                          rows={2}
                          value={editNotesDraft}
                          onChange={(e) => setEditNotesDraft(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              await handlePatchDemoImage(
                                item.id,
                                { title: editTitleDraft, visualNotes: editNotesDraft },
                                'Descrição atualizada.'
                              );
                              setEditingTextId(null);
                            }}
                            className="btn-gold-primary px-2.5 py-1 rounded-sm text-[11px] font-semibold cursor-pointer"
                          >
                            Salvar texto
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTextId(null)}
                            className="px-2.5 py-1 text-[11px] text-[#493729] cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-base font-semibold text-[#1C1712] leading-snug">
                            {item.title}
                          </h3>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTextId(item.id);
                              setEditTitleDraft(item.title);
                              setEditNotesDraft(item.visualNotes);
                            }}
                            className="text-[11px] font-medium text-[#80613B] hover:underline shrink-0 cursor-pointer"
                          >
                            Editar texto
                          </button>
                        </div>
                        {item.visualNotes && (
                          <p className="text-xs text-[#493729]/80 mt-1 line-clamp-2">
                            {item.visualNotes}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Department & Category Reassignment */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#80613B] mb-0.5">
                          Departamento
                        </label>
                        <select
                          aria-label={`Departamento de ${item.title}`}
                          disabled={isBusy}
                          value={item.department}
                          onChange={(e) => {
                            const nextDept = e.target.value as Department;
                            const firstCat = categories.find((c) => c.department === nextDept);
                            if (firstCat) {
                              void handlePatchDemoImage(
                                item.id,
                                {
                                  department: nextDept,
                                  categoryId: firstCat.id,
                                  needsConfirmation: false,
                                },
                                `Movida para ${DEPARTMENT_LABELS[nextDept].short} / ${firstCat.name}.`
                              );
                            }
                          }}
                          className="w-full min-h-[34px] px-2 py-1 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs"
                        >
                          <option value="feminino">Feminino</option>
                          <option value="masculino">Masculino</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#80613B] mb-0.5">
                          Categoria
                        </label>
                        <select
                          aria-label={`Categoria de ${item.title}`}
                          disabled={isBusy}
                          value={item.categoryId}
                          onChange={(e) => {
                            const nextCatId = e.target.value;
                            const cat = categories.find((c) => c.id === nextCatId);
                            void handlePatchDemoImage(
                              item.id,
                              { categoryId: nextCatId, needsConfirmation: false },
                              `Categoria alterada para ${cat?.name || nextCatId}.`
                            );
                          }}
                          className="w-full min-h-[34px] px-2 py-1 rounded-sm bg-[#F7F1E7] border border-[#80613B]/35 text-xs"
                        >
                          {deptCategories.map(({ group, items }) => (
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
                    </div>

                    {/* Placements */}
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#80613B] mb-1">
                        Onde aparece no site:
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {PLACEMENT_OPTIONS.map((opt) => {
                          const checked = item.placements.includes(opt.id);
                          return (
                            <label
                              key={opt.id}
                              className="inline-flex items-center gap-1 text-[11px] text-[#1C1712] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                disabled={isBusy}
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? item.placements.filter((p) => p !== opt.id)
                                    : [...item.placements, opt.id];
                                  if (next.length === 0) {
                                    onNotify('err', 'Mantenha ao menos um local de exibição.');
                                    return;
                                  }
                                  void handlePatchDemoImage(item.id, { placements: next });
                                }}
                                className="accent-[#B08A45]"
                              />
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Delete Action */}
                  <div className="pt-2.5 border-t border-[#80613B]/15 flex items-center justify-end gap-2">
                    {confirmDeleteId === item.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 text-xs text-[#493729] cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteDemoImage(item.id)}
                          className="px-3 py-1 rounded-sm bg-[#1C1712] text-[#D6B879] border border-[#B08A45] text-xs font-semibold cursor-pointer"
                        >
                          Confirmar exclusão
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#80613B] hover:text-[#1C1712] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Excluir imagem</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
