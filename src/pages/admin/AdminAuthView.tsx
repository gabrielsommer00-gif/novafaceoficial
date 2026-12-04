import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { NovaFaceLogo } from '../../components/NovaFaceLogo.tsx';
import {
  fetchAdminAuthStatus,
  loginAdmin,
  setupAdminPassword,
} from '../../lib/api.ts';

interface AdminAuthViewProps {
  logoUrl: string;
  onAuthenticated: (token: string) => void;
  onBackPublic: () => void;
}

export function AdminAuthView({
  logoUrl,
  onAuthenticated,
  onBackPublic,
}: AdminAuthViewProps) {
  const [loading, setLoading] = useState(true);
  const [requiresSetup, setRequiresSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminAuthStatus()
      .then((res) => {
        setRequiresSetup(res.requiresSetup);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível verificar o estado de autenticação.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiresSetup) {
      if (password.length < 8) {
        setError('A senha administrativa deve ter no mínimo 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('A confirmação de senha não confere.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await setupAdminPassword(password);
        onAuthenticated(res.token);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao configurar senha.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginAdmin(password);
      onAuthenticated(res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao autenticar.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5E8E2] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <NovaFaceLogo logoUrl={logoUrl} size="sm" />
          <button
            type="button"
            onClick={onBackPublic}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524B47] hover:text-[#0B0B0B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar ao site</span>
          </button>
        </div>

        <div className="p-7 sm:p-8 rounded-xl bg-[#FCF8F6] border border-[#C4611D]/22 shadow-xs space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#524B47]">
              {requiresSetup ? (
                <ShieldCheck className="w-4 h-4 text-[#9F4C14]" />
              ) : (
                <Lock className="w-4 h-4 text-[#9F4C14]" />
              )}
              <span>NovaFace Gestão</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl text-[#0B0B0B]">
              {requiresSetup
                ? 'Configurar Acesso Administrativo'
                : 'Acesso Administrativo'}
            </h1>
            <p className="text-sm text-[#524B47] leading-relaxed">
              {requiresSetup
                ? 'Primeiro acesso detectado. Defina a senha administrativa da unidade para proteger o painel de gestão.'
                : 'Área restrita à equipe autorizada da NovaFace São Caetano do Sul.'}
            </p>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-[#524B47]">
              Verificando credenciais...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-[#F8CFD3]/65 border border-[#C4611D]/35 text-xs text-[#0B0B0B]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#0B0B0B] mb-1.5"
                >
                  {requiresSetup ? 'Nova senha administrativa' : 'Senha'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#F5E8E2]/65 border border-[#C4611D]/30 text-sm text-[#0B0B0B] focus:outline-none focus:ring-2 focus:ring-[#0B0B0B]"
                />
              </div>

              {requiresSetup && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-medium text-[#0B0B0B] mb-1.5"
                  >
                    Confirmar senha administrativa
                  </label>
                  <input
                    id="admin-password-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#F5E8E2]/65 border border-[#C4611D]/30 text-sm text-[#0B0B0B] focus:outline-none focus:ring-2 focus:ring-[#0B0B0B]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-md bg-[#0B0B0B] text-[#FCF8F6] text-sm font-medium hover:bg-[#1C1A19] disabled:opacity-60 transition-colors min-h-[44px]"
              >
                {submitting
                  ? 'Validando...'
                  : requiresSetup
                    ? 'Definir Senha e Acessar Painel'
                    : 'Entrar no Painel'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
