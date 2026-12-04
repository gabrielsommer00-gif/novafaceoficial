import {
  ArrowDown,
  ArrowUp,
  Building2,
  ClipboardList,
  Columns2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider.tsx';
import { NovaFaceLogo } from '../../components/NovaFaceLogo.tsx';
import { ImageUploadField } from '../../components/admin/ImageUploadField.tsx';
import {
  createAdminBeforeAfter,
  createAdminProfessional,
  createAdminTreatment,
  deleteAdminBeforeAfter,
  deleteAdminTreatment,
  fetchAdminOverview,
  purgeExpiredAdminRequests,
  reorderAdminBeforeAfter,
  updateAdminBeforeAfter,
  updateAdminProfessional,
  updateAdminRequestStatus,
  updateAdminSettings,
  updateAdminTreatment,
} from '../../lib/api.ts';
import {
  BEFORE_AFTER_CATEGORIES,
  getCategoryDisplayName,
} from '../../lib/categoryMedia.ts';
import type {
  BeforeAfterCase,
  BeforeAfterCategory,
  EvaluationRequest,
  ImageKind,
  InstitutionalSettings,
  Professional,
  RequestStatus,
  Treatment,
  TreatmentCategory,
  TreatmentStatus,
} from '../../types.ts';

interface AdminDashboardPageProps {
  token: string;
  onLogout: () => void;
  onExitToPublic: () => void;
  onDataMutated: () => void;
}

type AdminTab =
  | 'overview'
  | 'treatments'
  | 'before_after'
  | 'professionals'
  | 'institutional'
  | 'requests';

const CATEGORIES: TreatmentCategory[] = [
  'Estética Facial',
  'Estética Corporal',
  'Laser e Tecnologias',
  'Odontologia',
];

const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  novo: 'Novo',
  em_contato: 'Em contato',
  em_atendimento: 'Em atendimento',
  concluido: 'Concluído',
};

export function AdminDashboardPage({
  token,
  onLogout,
  onExitToPublic,
  onDataMutated,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useState<InstitutionalSettings | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [requests, setRequests] = useState<EvaluationRequest[]>([]);
  const [beforeAfterCases, setBeforeAfterCases] = useState<BeforeAfterCase[]>(
    []
  );

  // Treatment editing/creating state
  const [editingTreatment, setEditingTreatment] =
    useState<Partial<Treatment> | null>(null);
  const [treatmentSearch, setTreatmentSearch] = useState('');

  // Before & After editing/creating state
  const [editingBeforeAfter, setEditingBeforeAfter] =
    useState<Partial<BeforeAfterCase> | null>(null);
  const [beforeAfterFilter, setBeforeAfterFilter] = useState<
    'Todas' | BeforeAfterCategory
  >('Todas');
  const [previewCaseId, setPreviewCaseId] = useState<number | null>(null);

  // Professional editing/creating state
  const [editingProf, setEditingProf] =
    useState<Partial<Professional> | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminOverview(token);
      setSettings(data.settings);
      setTreatments(data.treatments);
      setProfessionals(data.professionals);
      setRequests(data.requests);
      setBeforeAfterCases(data.beforeAfterCases || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sessão expirada ou erro ao carregar painel.'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const notifySuccess = (msg: string) => {
    setFeedback(msg);
    setError(null);
    onDataMutated();
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleSaveTreatment = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTreatment) return;
    setError(null);
    try {
      if (editingTreatment.id) {
        const res = await updateAdminTreatment(
          token,
          editingTreatment.id,
          editingTreatment
        );
        setTreatments(res.treatments);
        notifySuccess('Procedimento atualizado com sucesso.');
      } else {
        const res = await createAdminTreatment(token, editingTreatment);
        setTreatments(res.treatments);
        notifySuccess('Novo procedimento cadastrado.');
      }
      setEditingTreatment(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  };

  const handleDeleteTreatment = async (id: number) => {
    setError(null);
    try {
      const res = await deleteAdminTreatment(token, id);
      setTreatments(res.treatments);
      notifySuccess('Procedimento removido do catálogo.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  };

  const handleSaveProf = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProf) return;
    setError(null);
    try {
      if (editingProf.id) {
        const res = await updateAdminProfessional(
          token,
          editingProf.id,
          editingProf
        );
        setProfessionals(res.professionals);
        notifySuccess('Dados do especialista atualizados.');
      } else {
        const res = await createAdminProfessional(token, editingProf);
        setProfessionals(res.professionals);
        notifySuccess('Especialista cadastrado.');
      }
      setEditingProf(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setError(null);
    try {
      const res = await updateAdminSettings(token, settings);
      setSettings(res.settings);
      notifySuccess('Informações institucionais atualizadas.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar ajustes.');
    }
  };

  const handleUpdateRequest = async (
    id: number,
    payload: { status?: RequestStatus; admin_notes?: string }
  ) => {
    try {
      const res = await updateAdminRequestStatus(token, id, payload);
      setRequests(res.requests);
      notifySuccess('Solicitação atualizada.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao atualizar solicitação.'
      );
    }
  };

  const handlePurgeExpired = async () => {
    try {
      const res = await purgeExpiredAdminRequests(token);
      setRequests(res.requests);
      notifySuccess('Limpeza de solicitações concluídas expiradas executada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro na limpeza.');
    }
  };

  const handleSaveBeforeAfter = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingBeforeAfter) return;
    setError(null);
    if (
      !editingBeforeAfter.before_image_url ||
      !editingBeforeAfter.after_image_url
    ) {
      setError('Envie as duas fotografias reais (Antes e Depois).');
      return;
    }
    try {
      if (editingBeforeAfter.id) {
        const res = await updateAdminBeforeAfter(
          token,
          editingBeforeAfter.id,
          editingBeforeAfter
        );
        setBeforeAfterCases(res.beforeAfterCases);
        notifySuccess('Comparação Antes e Depois atualizada.');
      } else {
        const res = await createAdminBeforeAfter(token, editingBeforeAfter);
        setBeforeAfterCases(res.beforeAfterCases);
        notifySuccess('Nova comparação Antes e Depois cadastrada.');
      }
      setEditingBeforeAfter(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao salvar comparação Antes e Depois.'
      );
    }
  };

  const handleMoveBeforeAfter = async (
    caseId: number,
    direction: -1 | 1
  ) => {
    const idx = beforeAfterCases.findIndex((c) => c.id === caseId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= beforeAfterCases.length) return;
    const copy = [...beforeAfterCases];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    setBeforeAfterCases(copy);
    try {
      const res = await reorderAdminBeforeAfter(
        token,
        copy.map((c) => c.id)
      );
      setBeforeAfterCases(res.beforeAfterCases);
      notifySuccess('Ordem de apresentação atualizada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao reordenar casos.');
    }
  };

  const handleDeleteBeforeAfter = async (id: number) => {
    setError(null);
    try {
      const res = await deleteAdminBeforeAfter(token, id);
      setBeforeAfterCases(res.beforeAfterCases);
      notifySuccess('Comparação removida.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir caso.');
    }
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'treatments', label: 'Procedimentos', icon: Sparkles },
    { id: 'before_after', label: 'Gerenciar Antes e Depois', icon: Columns2 },
    { id: 'professionals', label: 'Especialistas', icon: Users },
    { id: 'institutional', label: 'Institucional e LGPD', icon: Building2 },
    { id: 'requests', label: 'Solicitações', icon: ClipboardList },
  ];

  const activeTreatmentsCount = treatments.filter((t) => t.is_active).length;
  const activeProfsCount = professionals.filter((p) => p.is_active).length;
  const pendingRequestsCount = requests.filter(
    (r) => r.status === 'novo' || r.status === 'em_contato'
  ).length;

  const filteredTreatments = treatments.filter((t) => {
    const q = treatmentSearch.trim().toLowerCase();
    return (
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      getCategoryDisplayName(t.category).toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5E8E2] flex items-center justify-center text-sm text-[#524B47]">
        Carregando NovaFace Gestão...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5E8E2] text-[#0B0B0B] flex flex-col lg:flex-row">
      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#FCF8F6] border-r border-[#C4611D]/16 shrink-0">
        <div className="h-[68px] px-5 border-b border-[#C4611D]/16 flex items-center">
          <NovaFaceLogo logoUrl={settings?.logo_url || ''} size="sm" />
        </div>

        <div className="px-4 py-4">
          <p className="px-2 text-[11px] uppercase tracking-widest text-[#524B47] font-medium">
            NovaFace Gestão
          </p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-sm transition-colors ${
                    isActive
                      ? 'bg-[#0B0B0B] text-[#FCF8F6] font-medium'
                      : 'text-[#524B47] hover:bg-[#0B0B0B]/5 hover:text-[#0B0B0B]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'requests' && requests.length > 0 && (
                    <span className="text-xs tabular-nums opacity-80">
                      {requests.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-[#C4611D]/16 space-y-2">
          <button
            type="button"
            onClick={onExitToPublic}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-[#C4611D]/28 text-xs font-medium text-[#0B0B0B] hover:bg-[#CAF6E9]/35 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Ver site público</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium text-[#524B47] hover:text-[#0B0B0B] hover:bg-[#0B0B0B]/5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Encerrar sessão</span>
          </button>
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 h-[68px] bg-[#FCF8F6] border-b border-[#C4611D]/16 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menu administrativo"
              className="lg:hidden w-10 h-10 inline-flex items-center justify-center rounded-md border border-[#C4611D]/25 text-[#0B0B0B]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
            <div>
              <p className="text-[11px] text-[#524B47]">
                NovaFace Gestão · São Caetano do Sul
              </p>
              <h1 className="font-serif text-lg sm:text-xl text-[#0B0B0B]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitToPublic}
              className="px-3 py-1.5 rounded-md border border-[#C4611D]/28 text-xs font-medium text-[#0B0B0B] hover:bg-[#CAF6E9]/35 transition-colors whitespace-nowrap"
            >
              Site público
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="lg:hidden px-3 py-1.5 rounded-md text-xs font-medium text-[#524B47] hover:text-[#0B0B0B]"
            >
              Sair
            </button>
          </div>
        </header>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FCF8F6] border-b border-[#C4611D]/16 px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm ${
                    activeTab === item.id
                      ? 'bg-[#0B0B0B] text-[#FCF8F6] font-medium'
                      : 'text-[#524B47]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* CONTENT BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {feedback && (
            <div className="p-3.5 rounded-md bg-[#CAF6E9]/75 border border-[#0B0B0B]/15 text-sm text-[#0B0B0B]">
              {feedback}
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-md bg-[#F8CFD3] border border-[#C4611D]/35 text-sm text-[#0B0B0B]"
            >
              {error}
            </div>
          )}

          {/* TAB 1: VISÃO GERAL */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/18">
                  <p className="text-xs text-[#524B47]">
                    Solicitações recebidas
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#0B0B0B] tabular-nums">
                    {requests.length}
                  </p>
                  <p className="mt-1 text-xs text-[#524B47] tabular-nums">
                    {pendingRequestsCount} em acompanhamento inicial
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/18">
                  <p className="text-xs text-[#524B47]">
                    Procedimentos ativos
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#0B0B0B] tabular-nums">
                    {activeTreatmentsCount}
                  </p>
                  <p className="mt-1 text-xs text-[#524B47] tabular-nums">
                    de {treatments.length} cadastrados
                  </p>
                </div>

                <div className="p-5 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/18">
                  <p className="text-xs text-[#524B47]">
                    Especialistas ativos
                  </p>
                  <p className="mt-2 font-serif text-3xl text-[#0B0B0B] tabular-nums">
                    {activeProfsCount}
                  </p>
                  <p className="mt-1 text-xs text-[#524B47] tabular-nums">
                    de {professionals.length} cadastrados
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/18 space-y-4">
                <h2 className="font-serif text-xl text-[#0B0B0B]">
                  Atalhos de Gestão
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('treatments')}
                    className="p-4 rounded-lg border border-[#C4611D]/20 text-left hover:border-[#C4611D]/55 transition-colors"
                  >
                    <p className="font-medium text-sm text-[#0B0B0B]">
                      Gerenciar Procedimentos
                    </p>
                    <p className="mt-1 text-xs text-[#524B47]">
                      Ativar, destacar, trocar imagens ou vincular especialista.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('before_after')}
                    className="p-4 rounded-lg border border-[#C4611D]/20 text-left hover:border-[#C4611D]/55 transition-colors"
                  >
                    <p className="font-medium text-sm text-[#0B0B0B]">
                      Gerenciar Antes e Depois
                    </p>
                    <p className="mt-1 text-xs text-[#524B47] tabular-nums">
                      {beforeAfterCases.filter((c) => c.is_active && c.is_authorized).length}{' '}
                      casos publicados com autorização.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('institutional')}
                    className="p-4 rounded-lg border border-[#C4611D]/20 text-left hover:border-[#C4611D]/55 transition-colors"
                  >
                    <p className="font-medium text-sm text-[#0B0B0B]">
                      Textos e Contato da Unidade
                    </p>
                    <p className="mt-1 text-xs text-[#524B47]">
                      Atualizar endereço, WhatsApp, horários e política LGPD.
                    </p>
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white border border-[#0B0B0B]/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-[#0B0B0B]">
                    Solicitações Recentes
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('requests')}
                    className="text-xs font-medium text-[#0B0B0B] hover:underline"
                  >
                    Ver todas
                  </button>
                </div>

                {requests.length === 0 ? (
                  <p className="text-sm text-[#524B47]">
                    Nenhuma solicitação registrada até o momento. Os contatos
                    enviados pelo formulário público “Agendar Minha Avaliação”
                    aparecerão aqui automaticamente.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0B0B0B]/8">
                    {requests.slice(0, 5).map((req) => (
                      <div
                        key={req.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#0B0B0B]">
                            {req.client_name}
                          </p>
                          <p className="text-xs text-[#524B47]">
                            {req.procedure_name} · {req.preferred_period}
                          </p>
                        </div>
                        <span className="text-xs text-[#524B47] tabular-nums">
                          {REQUEST_STATUS_LABELS[req.status]} ·{' '}
                          {new Date(req.created_at).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PROCEDIMENTOS */}
          {activeTab === 'treatments' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  type="search"
                  value={treatmentSearch}
                  onChange={(e) => setTreatmentSearch(e.target.value)}
                  placeholder="Filtrar procedimentos por nome ou categoria..."
                  className="w-full sm:w-80 px-3.5 py-2 rounded-md bg-white border border-[#0B0B0B]/15 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B0B0B]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditingTreatment({
                      name: '',
                      category: 'Estética Facial',
                      short_description: '',
                      approved_info: '',
                      evaluation_guidance:
                        'Solicite sua avaliação presencial pelo WhatsApp oficial da unidade.',
                      image_url: null,
                      image_kind: 'none',
                      professional_id: null,
                      is_active: true,
                      is_featured: false,
                      status: 'available',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19] whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Procedimento</span>
                </button>
              </div>

              {editingTreatment && (
                <form
                  onSubmit={handleSaveTreatment}
                  className="p-6 rounded-xl bg-white border border-[#0B0B0B]/20 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 pb-3">
                    <h2 className="font-serif text-xl text-[#0B0B0B]">
                      {editingTreatment.id
                        ? `Editar: ${editingTreatment.name}`
                        : 'Cadastrar Novo Procedimento'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingTreatment(null)}
                      className="text-xs text-[#524B47] hover:text-[#0B0B0B]"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Título do procedimento
                      </label>
                      <input
                        type="text"
                        required
                        value={editingTreatment.name || ''}
                        onChange={(e) =>
                          setEditingTreatment({
                            ...editingTreatment,
                            name: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Categoria
                      </label>
                      <select
                        value={editingTreatment.category || 'Estética Facial'}
                        onChange={(e) =>
                          setEditingTreatment({
                            ...editingTreatment,
                            category: e.target.value as TreatmentCategory,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#C4611D]/25 text-sm bg-[#FCF8F6]"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {getCategoryDisplayName(c)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Disponibilidade
                      </label>
                      <select
                        value={editingTreatment.status || 'available'}
                        onChange={(e) =>
                          setEditingTreatment({
                            ...editingTreatment,
                            status: e.target.value as TreatmentStatus,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm bg-white"
                      >
                        <option value="available">
                          Disponível para avaliação
                        </option>
                        <option value="on_request">Sob consulta</option>
                        <option value="unavailable">
                          Temporariamente indisponível
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Profissional responsável (quando confirmado)
                      </label>
                      <select
                        value={editingTreatment.professional_id ?? ''}
                        onChange={(e) =>
                          setEditingTreatment({
                            ...editingTreatment,
                            professional_id: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm bg-white"
                      >
                        <option value="">Não vinculado</option>
                        {professionals.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.role_title})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                      Apresentação curta
                    </label>
                    <textarea
                      rows={2}
                      value={editingTreatment.short_description || ''}
                      onChange={(e) =>
                        setEditingTreatment({
                          ...editingTreatment,
                          short_description: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                      Informações aprovadas pela empresa
                    </label>
                    <textarea
                      rows={3}
                      value={editingTreatment.approved_info || ''}
                      onChange={(e) =>
                        setEditingTreatment({
                          ...editingTreatment,
                          approved_info: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                      Orientação para solicitar avaliação
                    </label>
                    <input
                      type="text"
                      value={editingTreatment.evaluation_guidance || ''}
                      onChange={(e) =>
                        setEditingTreatment({
                          ...editingTreatment,
                          evaluation_guidance: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start pt-2 border-t border-[#0B0B0B]/10">
                    <ImageUploadField
                      token={token}
                      label="Fotografia / Imagem do procedimento"
                      value={editingTreatment.image_url || null}
                      onChange={(url) =>
                        setEditingTreatment({
                          ...editingTreatment,
                          image_url: url,
                          image_kind: url
                            ? editingTreatment.image_kind === 'none'
                              ? 'authorized_photo'
                              : editingTreatment.image_kind
                            : 'none',
                        })
                      }
                    />

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Classificação da imagem (LGPD / Transparência)
                      </label>
                      <select
                        value={editingTreatment.image_kind || 'none'}
                        onChange={(e) =>
                          setEditingTreatment({
                            ...editingTreatment,
                            image_kind: e.target.value as ImageKind,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm bg-white"
                      >
                        <option value="none">
                          Sem fotografia (composição neutra)
                        </option>
                        <option value="editorial">
                          Imagem ilustrativa editorial
                        </option>
                        <option value="authorized_photo">
                          Fotografia autorizada
                        </option>
                      </select>

                      <div className="mt-4 flex items-center gap-6 text-xs text-[#0B0B0B]">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingTreatment.is_active !== false}
                            onChange={(e) =>
                              setEditingTreatment({
                                ...editingTreatment,
                                is_active: e.target.checked,
                              })
                            }
                          />
                          <span>Ativo no catálogo público</span>
                        </label>

                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(editingTreatment.is_featured)}
                            onChange={(e) =>
                              setEditingTreatment({
                                ...editingTreatment,
                                is_featured: e.target.checked,
                              })
                            }
                          />
                          <span>Destacar na página inicial</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingTreatment(null)}
                      className="px-4 py-2 rounded-md border border-[#0B0B0B]/20 text-xs font-medium text-[#524B47]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19]"
                    >
                      Salvar Procedimento
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-xl bg-white border border-[#0B0B0B]/10 overflow-hidden">
                <div className="divide-y divide-[#0B0B0B]/8">
                  {filteredTreatments.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5E8E2]/60 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#524B47]">
                          <span>{getCategoryDisplayName(t.category)}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.is_active ? 'Ativo' : 'Oculto'}
                          </span>
                          {t.is_featured && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#0B0B0B] font-medium">
                                Destaque Home
                              </span>
                            </>
                          )}
                          {t.professional_name && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{t.professional_name}</span>
                            </>
                          )}
                        </div>
                        <p className="font-serif text-lg text-[#0B0B0B] truncate">
                          {t.name}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateAdminTreatment(token, t.id, {
                              is_active: !t.is_active,
                            }).then((res) => {
                              setTreatments(res.treatments);
                              notifySuccess('Visibilidade atualizada.');
                            })
                          }
                          className="px-2.5 py-1.5 rounded-md border border-[#0B0B0B]/15 text-xs text-[#524B47] hover:text-[#0B0B0B]"
                        >
                          {t.is_active ? 'Desativar' : 'Ativar'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            updateAdminTreatment(token, t.id, {
                              is_featured: !t.is_featured,
                            }).then((res) => {
                              setTreatments(res.treatments);
                              notifySuccess('Destaque atualizado.');
                            })
                          }
                          className="px-2.5 py-1.5 rounded-md border border-[#0B0B0B]/15 text-xs text-[#524B47] hover:text-[#0B0B0B]"
                        >
                          {t.is_featured ? 'Remover destaque' : 'Destacar'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingTreatment(t)}
                          className="px-3 py-1.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          aria-label={`Excluir ${t.name}`}
                          onClick={() => handleDeleteTreatment(t.id)}
                          className="p-1.5 rounded-md text-[#524B47] hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2B: GERENCIAR ANTES E DEPOIS */}
          {activeTab === 'before_after' && (
            <div className="space-y-6">
              <div className="p-5 rounded-xl bg-[#F5E8E2] border border-[#0B0B0B]/12 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0B0B0B] shrink-0 mt-0.5" />
                <div className="text-xs text-[#524B47] leading-relaxed">
                  <p className="font-medium text-[#0B0B0B]">
                    Controle de autenticidade e autorização de imagem
                  </p>
                  <p className="mt-1">
                    Publique exclusivamente fotografias reais fornecidas pela
                    clínica com termo de autorização confirmado. Apenas casos
                    marcados simultaneamente como{' '}
                    <strong className="text-[#0B0B0B]">
                      Autorização confirmada
                    </strong>{' '}
                    e <strong className="text-[#0B0B0B]">Ativo</strong> aparecem
                    no visualizador público. Nunca misture pacientes diferentes
                    na mesma comparação.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setBeforeAfterFilter('Todas')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                      beforeAfterFilter === 'Todas'
                        ? 'bg-[#0B0B0B] text-[#FCF8F6]'
                        : 'bg-white border border-[#0B0B0B]/15 text-[#524B47]'
                    }`}
                  >
                    Todas ({beforeAfterCases.length})
                  </button>
                  {BEFORE_AFTER_CATEGORIES.map((cat) => {
                    const count = beforeAfterCases.filter(
                      (c) => c.category === cat
                    ).length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setBeforeAfterFilter(cat)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                          beforeAfterFilter === cat
                            ? 'bg-[#0B0B0B] text-[#FCF8F6]'
                            : 'bg-white border border-[#0B0B0B]/15 text-[#524B47]'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEditingBeforeAfter({
                      category:
                        beforeAfterFilter === 'Todas'
                          ? 'Harmonização facial'
                          : beforeAfterFilter,
                      title: '',
                      caption: '',
                      before_image_url: '',
                      after_image_url: '',
                      is_authorized: false,
                      authorization_note: '',
                      is_active: true,
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19] whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Caso Antes e Depois</span>
                </button>
              </div>

              {editingBeforeAfter && (
                <form
                  onSubmit={handleSaveBeforeAfter}
                  className="p-6 rounded-xl bg-white border border-[#0B0B0B]/20 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 pb-3">
                    <h2 className="font-serif text-xl text-[#0B0B0B]">
                      {editingBeforeAfter.id
                        ? `Editar Caso: ${editingBeforeAfter.title}`
                        : 'Cadastrar Nova Comparação Antes e Depois'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingBeforeAfter(null)}
                      className="text-xs text-[#524B47] hover:text-[#0B0B0B]"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Categoria do procedimento
                      </label>
                      <select
                        value={
                          editingBeforeAfter.category || 'Harmonização facial'
                        }
                        onChange={(e) =>
                          setEditingBeforeAfter({
                            ...editingBeforeAfter,
                            category: e.target.value as BeforeAfterCategory,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm bg-white"
                      >
                        {BEFORE_AFTER_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Identificação do caso (exibida ao público)
                      </label>
                      <input
                        type="text"
                        required
                        value={editingBeforeAfter.title || ''}
                        onChange={(e) =>
                          setEditingBeforeAfter({
                            ...editingBeforeAfter,
                            title: e.target.value,
                          })
                        }
                        placeholder="Ex: Caso 01 — Contorno e naturalidade labial"
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                      Legenda / descrição discreta
                    </label>
                    <textarea
                      rows={2}
                      value={editingBeforeAfter.caption || ''}
                      onChange={(e) =>
                        setEditingBeforeAfter({
                          ...editingBeforeAfter,
                          caption: e.target.value,
                        })
                      }
                      placeholder="Contexto aprovado do resultado (sem expor dados pessoais do paciente)."
                      className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#0B0B0B]/10">
                    <ImageUploadField
                      token={token}
                      label="Fotografia do ANTES (imagem base)"
                      value={editingBeforeAfter.before_image_url || null}
                      allowClear={false}
                      onChange={(url) =>
                        setEditingBeforeAfter({
                          ...editingBeforeAfter,
                          before_image_url: url || '',
                        })
                      }
                    />

                    <ImageUploadField
                      token={token}
                      label="Fotografia do DEPOIS (imagem sobreposta)"
                      value={editingBeforeAfter.after_image_url || null}
                      allowClear={false}
                      onChange={(url) =>
                        setEditingBeforeAfter({
                          ...editingBeforeAfter,
                          after_image_url: url || '',
                        })
                      }
                    />
                  </div>

                  {editingBeforeAfter.before_image_url &&
                    editingBeforeAfter.after_image_url && (
                      <div className="p-4 rounded-xl bg-[#F5E8E2] border border-[#0B0B0B]/10 space-y-3">
                        <p className="text-xs font-medium text-[#0B0B0B]">
                          Pré-visualização interativa do controle deslizante
                        </p>
                        <div className="max-w-lg">
                          <BeforeAfterSlider
                            beforeImageUrl={editingBeforeAfter.before_image_url}
                            afterImageUrl={editingBeforeAfter.after_image_url}
                            title={editingBeforeAfter.title || 'Prévia'}
                          />
                        </div>
                      </div>
                    )}

                  <div className="p-4 rounded-xl bg-[#F5E8E2] border border-[#0B0B0B]/12 space-y-3">
                    <label className="inline-flex items-start gap-2.5 text-xs text-[#0B0B0B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingBeforeAfter.is_authorized)}
                        onChange={(e) =>
                          setEditingBeforeAfter({
                            ...editingBeforeAfter,
                            is_authorized: e.target.checked,
                          })
                        }
                        className="mt-0.5"
                      />
                      <span>
                        <strong>
                          Autorização expressa de uso de imagem confirmada
                        </strong>{' '}
                        — declaro que a unidade possui consentimento formal do(a)
                        paciente e que as fotografias correspondem à mesma pessoa,
                        sem edição artificial.
                      </span>
                    </label>

                    <div>
                      <label className="block text-xs font-medium text-[#0B0B0B] mb-1">
                        Registro interno da autorização (uso administrativo, não
                        exibido no site)
                      </label>
                      <input
                        type="text"
                        value={editingBeforeAfter.authorization_note || ''}
                        onChange={(e) =>
                          setEditingBeforeAfter({
                            ...editingBeforeAfter,
                            authorization_note: e.target.value,
                          })
                        }
                        placeholder="Ex: Termo assinado em prontuário · arquivado na unidade"
                        className="w-full px-3 py-2 rounded-md bg-white border border-[#0B0B0B]/20 text-xs"
                      />
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#0B0B0B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingBeforeAfter.is_active !== false}
                        onChange={(e) =>
                          setEditingBeforeAfter({
                            ...editingBeforeAfter,
                            is_active: e.target.checked,
                          })
                        }
                      />
                      <span>Ativo para exibição na galeria pública</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingBeforeAfter(null)}
                      className="px-4 py-2 rounded-md border border-[#0B0B0B]/20 text-xs text-[#524B47]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19]"
                    >
                      Salvar Comparação
                    </button>
                  </div>
                </form>
              )}

              {beforeAfterCases.filter(
                (c) =>
                  beforeAfterFilter === 'Todas' ||
                  c.category === beforeAfterFilter
              ).length === 0 ? (
                <div className="p-10 rounded-xl bg-white border border-[#0B0B0B]/10 text-center space-y-2">
                  <p className="font-serif text-xl text-[#0B0B0B]">
                    Nenhuma comparação cadastrada nesta seleção
                  </p>
                  <p className="text-sm text-[#524B47]">
                    Enquanto não houver casos autorizados e ativos, o site
                    público exibirá a mensagem elegante: “Em breve, novos
                    resultados serão apresentados nesta categoria.”
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {beforeAfterCases
                    .filter(
                      (c) =>
                        beforeAfterFilter === 'Todas' ||
                        c.category === beforeAfterFilter
                    )
                    .map((item) => {
                      const globalIdx = beforeAfterCases.findIndex(
                        (x) => x.id === item.id
                      );
                      const isPublished = item.is_active && item.is_authorized;

                      return (
                        <div
                          key={item.id}
                          className="p-5 rounded-xl bg-white border border-[#0B0B0B]/10 space-y-4"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4 min-w-0">
                              <div className="flex items-center gap-1.5 shrink-0">
                                <img
                                  src={item.before_image_url}
                                  alt={`${item.title} Antes`}
                                  referrerPolicy="no-referrer"
                                  className="w-16 h-16 rounded-md object-cover border border-[#0B0B0B]/15"
                                />
                                <img
                                  src={item.after_image_url}
                                  alt={`${item.title} Depois`}
                                  referrerPolicy="no-referrer"
                                  className="w-16 h-16 rounded-md object-cover border border-[#0B0B0B]/15"
                                />
                              </div>

                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-[#524B47]">
                                  <span>{item.category}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {isPublished
                                      ? 'Publicado no site'
                                      : !item.is_authorized
                                        ? 'Aguardando autorização'
                                        : 'Oculto'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    Ordem {globalIdx + 1}
                                  </span>
                                </div>
                                <h3 className="font-serif text-lg text-[#0B0B0B] truncate">
                                  {item.title}
                                </h3>
                                {item.caption && (
                                  <p className="text-xs text-[#524B47] line-clamp-1">
                                    {item.caption}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                aria-label="Mover para cima"
                                disabled={globalIdx <= 0}
                                onClick={() =>
                                  handleMoveBeforeAfter(item.id, -1)
                                }
                                className="p-2 rounded-md border border-[#0B0B0B]/15 text-[#524B47] disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Mover para baixo"
                                disabled={
                                  globalIdx === beforeAfterCases.length - 1
                                }
                                onClick={() =>
                                  handleMoveBeforeAfter(item.id, 1)
                                }
                                className="p-2 rounded-md border border-[#0B0B0B]/15 text-[#524B47] disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewCaseId(
                                    previewCaseId === item.id ? null : item.id
                                  )
                                }
                                className="px-2.5 py-1.5 rounded-md border border-[#0B0B0B]/15 text-xs text-[#0B0B0B]"
                              >
                                {previewCaseId === item.id
                                  ? 'Fechar prévia'
                                  : 'Testar slider'}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  updateAdminBeforeAfter(token, item.id, {
                                    is_active: !item.is_active,
                                  }).then((res) => {
                                    setBeforeAfterCases(res.beforeAfterCases);
                                    notifySuccess('Exibição atualizada.');
                                  })
                                }
                                className="px-2.5 py-1.5 rounded-md border border-[#0B0B0B]/15 text-xs text-[#524B47] hover:text-[#0B0B0B]"
                              >
                                {item.is_active ? 'Desativar' : 'Ativar'}
                              </button>

                              <button
                                type="button"
                                onClick={() => setEditingBeforeAfter(item)}
                                className="px-3 py-1.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium"
                              >
                                Editar
                              </button>

                              <button
                                type="button"
                                aria-label={`Excluir ${item.title}`}
                                onClick={() => handleDeleteBeforeAfter(item.id)}
                                className="p-2 rounded-md text-[#524B47] hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {previewCaseId === item.id && (
                            <div className="pt-4 border-t border-[#0B0B0B]/10 max-w-xl">
                              <BeforeAfterSlider
                                beforeImageUrl={item.before_image_url}
                                afterImageUrl={item.after_image_url}
                                title={item.title}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ESPECIALISTAS */}
          {activeTab === 'professionals' && (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingProf({
                      name: '',
                      role_title: '',
                      registry: '',
                      specialty_area: '',
                      bio: '',
                      photo_url: null,
                      is_active: true,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Especialista</span>
                </button>
              </div>

              {editingProf && (
                <form
                  onSubmit={handleSaveProf}
                  className="p-6 rounded-xl bg-white border border-[#0B0B0B]/20 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#0B0B0B]/10 pb-3">
                    <h2 className="font-serif text-xl text-[#0B0B0B]">
                      {editingProf.id
                        ? `Editar: ${editingProf.name}`
                        : 'Cadastrar Especialista'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingProf(null)}
                      className="text-xs text-[#524B47]"
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Nome completo
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProf.name || ''}
                        onChange={(e) =>
                          setEditingProf({ ...editingProf, name: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Formação / Cargo
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProf.role_title || ''}
                        onChange={(e) =>
                          setEditingProf({
                            ...editingProf,
                            role_title: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Registro profissional (COREN / CRO — quando informado)
                      </label>
                      <input
                        type="text"
                        value={editingProf.registry || ''}
                        onChange={(e) =>
                          setEditingProf({
                            ...editingProf,
                            registry: e.target.value,
                          })
                        }
                        placeholder="Ex: CRO-SP 41554 ou COREN-SP 223913"
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Área de atuação
                      </label>
                      <input
                        type="text"
                        required
                        value={editingProf.specialty_area || ''}
                        onChange={(e) =>
                          setEditingProf({
                            ...editingProf,
                            specialty_area: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Apresentação profissional
                    </label>
                    <textarea
                      rows={4}
                      value={editingProf.bio || ''}
                      onChange={(e) =>
                        setEditingProf({ ...editingProf, bio: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                    />
                  </div>

                  <ImageUploadField
                    token={token}
                    label="Fotografia oficial do profissional"
                    value={editingProf.photo_url || null}
                    onChange={(url) =>
                      setEditingProf({ ...editingProf, photo_url: url })
                    }
                  />

                  <label className="inline-flex items-center gap-2 text-xs text-[#0B0B0B]">
                    <input
                      type="checkbox"
                      checked={editingProf.is_active !== false}
                      onChange={(e) =>
                        setEditingProf({
                          ...editingProf,
                          is_active: e.target.checked,
                        })
                      }
                    />
                    <span>Exibir publicamente em Nossos Especialistas</span>
                  </label>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProf(null)}
                      className="px-4 py-2 rounded-md border border-[#0B0B0B]/20 text-xs"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium"
                    >
                      Salvar Especialista
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {professionals.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-xl bg-white border border-[#0B0B0B]/10 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <p className="text-xs text-[#524B47]">
                        {p.role_title}
                        {p.registry ? ` · ${p.registry}` : ''} ·{' '}
                        {p.is_active ? 'Ativo' : 'Oculto'}
                      </p>
                      <h3 className="font-serif text-xl text-[#0B0B0B]">
                        {p.name}
                      </h3>
                      <p className="text-xs text-[#9F4C14] font-medium">
                        {p.specialty_area}
                      </p>
                      <p className="text-sm text-[#524B47]">{p.bio}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-3 border-t border-[#0B0B0B]/8">
                      <button
                        type="button"
                        onClick={() => setEditingProf(p)}
                        className="px-3 py-1.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateAdminProfessional(token, p.id, {
                            is_active: !p.is_active,
                          }).then((res) => {
                            setProfessionals(res.professionals);
                            notifySuccess('Exibição pública atualizada.');
                          })
                        }
                        className="px-3 py-1.5 rounded-md border border-[#0B0B0B]/15 text-xs text-[#524B47]"
                      >
                        {p.is_active ? 'Ocultar' : 'Ativar'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: INSTITUCIONAL E LGPD */}
          {activeTab === 'institutional' && settings && (
            <form
              onSubmit={handleSaveSettings}
              className="p-6 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/18 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Endereço completo (São Caetano do Sul)
                  </label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) =>
                      setSettings({ ...settings, address: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    WhatsApp comercial
                  </label>
                  <input
                    type="text"
                    value={settings.whatsapp}
                    onChange={(e) =>
                      setSettings({ ...settings, whatsapp: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Instagram
                  </label>
                  <input
                    type="text"
                    value={settings.instagram}
                    onChange={(e) =>
                      setSettings({ ...settings, instagram: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Informações de atendimento (exibido no contato e rodapé)
                  </label>
                  <input
                    type="text"
                    value={settings.attendance_info}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        attendance_info: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Título principal (Hero)
                  </label>
                  <input
                    type="text"
                    value={settings.hero_title}
                    onChange={(e) =>
                      setSettings({ ...settings, hero_title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Texto de apoio (Hero)
                  </label>
                  <textarea
                    rows={2}
                    value={settings.hero_subtitle}
                    onChange={(e) =>
                      setSettings({ ...settings, hero_subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#C4611D]/25 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Filosofia institucional (Sobre a NovaFace)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.about_philosophy}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        about_philosophy: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Chamada de conversão (Título)
                  </label>
                  <input
                    type="text"
                    value={settings.cta_title}
                    onChange={(e) =>
                      setSettings({ ...settings, cta_title: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Prazo de retenção LGPD (dias para concluídos)
                  </label>
                  <input
                    type="number"
                    min={7}
                    max={3650}
                    value={settings.data_retention_days}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        data_retention_days: Number(e.target.value) || 90,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm tabular-nums"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium mb-1">
                    Aviso de privacidade (LGPD)
                  </label>
                  <textarea
                    rows={3}
                    value={settings.privacy_policy_note}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        privacy_policy_note: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-xs font-medium hover:bg-[#1C1A19]"
                >
                  Salvar Configurações Institucionais
                </button>
              </div>
            </form>
          )}

          {/* TAB 6: SOLICITAÇÕES */}
          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-[#524B47]">
                  Registros reais enviados pelo formulário “Agendar Minha
                  Avaliação”. Política de retenção:{' '}
                  <strong className="tabular-nums">
                    {settings?.data_retention_days ?? 90} dias
                  </strong>
                  .
                </p>

                {requests.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePurgeExpired}
                    className="px-3.5 py-2 rounded-md border border-[#0B0B0B]/20 text-xs font-medium text-[#0B0B0B] hover:bg-[#0B0B0B]/5 shrink-0"
                  >
                    Limpar concluídos expirados
                  </button>
                )}
              </div>

              {requests.length === 0 ? (
                <div className="p-10 rounded-xl bg-white border border-[#0B0B0B]/10 text-center space-y-2">
                  <p className="font-serif text-xl text-[#0B0B0B]">
                    Nenhuma solicitação recebida ainda
                  </p>
                  <p className="text-sm text-[#524B47]">
                    Quando um visitante preencher o formulário de solicitação de
                    avaliação na área pública, o registro aparecerá aqui.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="p-5 rounded-xl bg-white border border-[#0B0B0B]/10 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#524B47] tabular-nums">
                            Recebido em{' '}
                            {new Date(req.created_at).toLocaleString('pt-BR')} ·
                            Período: {req.preferred_period}
                          </p>
                          <h3 className="mt-1 font-serif text-xl text-[#0B0B0B]">
                            {req.client_name}
                          </h3>
                          <p className="text-sm text-[#0B0B0B]/85">
                            Procedimento: {req.procedure_name}
                          </p>
                          {req.message && (
                            <p className="mt-2 text-xs text-[#524B47] bg-[#F5E8E2] p-3 rounded-md border border-[#0B0B0B]/8">
                              “{req.message}”
                            </p>
                          )}
                        </div>

                        <select
                          aria-label={`Status de ${req.client_name}`}
                          value={req.status}
                          onChange={(e) =>
                            handleUpdateRequest(req.id, {
                              status: e.target.value as RequestStatus,
                            })
                          }
                          className="px-3 py-2 rounded-md border border-[#0B0B0B]/20 text-xs font-medium bg-white shrink-0"
                        >
                          <option value="novo">Novo</option>
                          <option value="em_contato">Em contato</option>
                          <option value="em_atendimento">Em atendimento</option>
                          <option value="concluido">Concluído</option>
                        </select>
                      </div>

                      <div className="pt-3 border-t border-[#0B0B0B]/8 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          defaultValue={req.admin_notes}
                          placeholder="Observações administrativas internas..."
                          onBlur={(e) => {
                            if (e.target.value !== req.admin_notes) {
                              handleUpdateRequest(req.id, {
                                admin_notes: e.target.value,
                              });
                            }
                          }}
                          className="flex-1 px-3 py-2 rounded-md bg-[#F5E8E2] border border-[#0B0B0B]/15 text-xs text-[#0B0B0B]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
