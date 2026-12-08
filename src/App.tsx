import { Suspense, useLayoutEffect } from "react";
import { lazyWithReload } from "@/lib/lazyWithReload";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import { EletivaSymbol } from "@/components/brand/EletivaSymbol";
import { HubLayout } from "@/components/layout/HubLayout";

import { SeoRouter } from "@/components/SeoRouter";
import { useDashboardDraftPersistence } from "@/hooks/useDashboardDraftPersistence";

// rotas eager: só a landing e o 404 (rota mais provável de primeiro paint)
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import { RootErrorBoundary } from "@/components/system/RootErrorBoundary";

// rotas-aluno tb lazy: cada uma vira chunk separado, reduz bundle inicial
const Auth = lazyWithReload(() => import("./pages/Auth.tsx"));
const AppDashboard = lazyWithReload(() => import("./pages/AppDashboard.tsx"));
const Pending = lazyWithReload(() => import("./pages/Pending.tsx"));

// rotas secundárias: lazy (cada página vira chunk separado)
const AccountSettings = lazyWithReload(() => import("./pages/AccountSettings.tsx"));
const AdminFbi = lazyWithReload(() => import("./pages/AdminFbi.tsx"));
const AdminHome = lazyWithReload(() => import("./pages/AdminHome.tsx"));
const AdminLayout = lazyWithReload(() =>
  import("./components/admin/layout/AdminLayout").then((m) => ({ default: m.AdminLayout })),
);
const AdminAula = lazyWithReload(() => import("./pages/AdminAula.tsx"));
const DossieAluno = lazyWithReload(() => import("./pages/DossieAluno.tsx"));
const ResetPassword = lazyWithReload(() => import("./pages/ResetPassword.tsx"));
const AuthConfirmar = lazyWithReload(() => import("./pages/AuthConfirmar.tsx"));
const HubIndex = lazyWithReload(() => import("./pages/HubIndex.tsx"));
const HubMateriais = lazyWithReload(() => import("./pages/HubMateriais.tsx"));



const TutorPage = lazyWithReload(() => import("./pages/TutorPage.tsx"));
const Modulo = lazyWithReload(() => import("./pages/Modulo.tsx"));
const Trilhas = lazyWithReload(() => import("./pages/Trilhas.tsx"));
const Glossario = lazyWithReload(() => import("./pages/Glossario.tsx"));
const MinhasEletivas = lazyWithReload(() => import("./pages/MinhasEletivas.tsx"));
const Eletivas = lazyWithReload(() => import("./pages/Eletivas.tsx"));
const EletivaHome = lazyWithReload(() => import("./pages/EletivaHome.tsx"));
const CertificadoEletiva = lazyWithReload(() => import("./pages/CertificadoEletiva.tsx"));
const Notificacoes = lazyWithReload(() => import("./pages/Notificacoes.tsx"));
const AdminRisco = lazyWithReload(() => import("./pages/AdminRisco.tsx"));
const AdminFluxo = lazyWithReload(() => import("./pages/AdminFluxo.tsx"));
const AdminNotificacoes = lazyWithReload(() => import("./pages/AdminNotificacoes.tsx"));
const AdminTurma = lazyWithReload(() => import("./pages/AdminTurma.tsx"));
const AdminStudentProfile = lazyWithReload(() => import("./pages/AdminStudentProfile.tsx"));
const Marco = lazyWithReload(() => import("./pages/Marco.tsx"));
const Comecar = lazyWithReload(() => import("./pages/Comecar.tsx"));
const PoliticaPrivacidade = lazyWithReload(() => import("./pages/PoliticaPrivacidade.tsx"));
const TermosDeUso = lazyWithReload(() => import("./pages/TermosDeUso.tsx"));
const Acompanhamento = lazyWithReload(() => import("./pages/Acompanhamento.tsx"));
const OAuthConsent = lazyWithReload(() => import("./pages/OAuthConsent.tsx"));
const AdminEletivaModulos = lazyWithReload(() => import("./pages/AdminEletivaModulos.tsx"));
const AdminModuloDetalhe = lazyWithReload(() => import("./pages/AdminModuloDetalhe.tsx"));
const AdminAvaliacaoModulos = lazyWithReload(() => import("./pages/AdminAvaliacaoModulos.tsx"));
const AdminEntregas = lazyWithReload(() => import("./pages/AdminEntregas.tsx"));
const AdminProjetos = lazyWithReload(() => import("./pages/AdminProjetos.tsx"));
const AdminTurmas = lazyWithReload(() => import("./pages/AdminTurmas.tsx"));
const AdminCertificados = lazyWithReload(() => import("./pages/AdminCertificados.tsx"));
const AdminTurmaRelatorio = lazyWithReload(() => import("./pages/AdminTurmaRelatorio.tsx"));
const AdminRespostas = lazyWithReload(() => import("./pages/AdminRespostas.tsx"));
const AdminVideos = lazyWithReload(() => import("./pages/AdminVideos.tsx"));
const AdminPulso = lazyWithReload(() => import("./pages/AdminPulso.tsx"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // não refaz fetch só por trocar de aba: evita "refresh" e perda de estado visual
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      staleTime: 30_000,
    },
  },
});

const RouteFallback = () => (
  <div className="min-h-dvh bg-perestroika-bege flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="motion-safe:animate-pulse">
        <EletivaSymbol size={72} pose="building" />
      </div>
      <p className="font-body text-xs text-perestroika-preto/55 lowercase">
        ajeitando os galhinhos...
      </p>
      <span className="sr-only">carregando</span>
    </div>
  </div>
);

const DashboardDraftPersistence = () => {
  useDashboardDraftPersistence();
  return null;
};

/**
 * toda troca de rota começa no topo. quando o link traz âncora (#feedback-do-educador,
 * por exemplo), não mexe: quem cuida do scroll é o efeito de âncora da própria página.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);
  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <SeoRouter />
          <DashboardDraftPersistence />

          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/eletivas" element={<Eletivas />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/auth/confirmar" element={<AuthConfirmar />} />
              <Route path="/comecar" element={<Comecar />} />
              {/* documentos legais: públicos, sem auth */}
              <Route path="/privacidade" element={<PoliticaPrivacidade />} />
              <Route path="/termos" element={<TermosDeUso />} />
              {/* link do mini-dossiê: abre sem login. o backend só devolve conteúdo
                  quando o estudante marcou o dossiê como público (ou é o próprio dono). */}
              <Route path="/dossie/:userId" element={<DossieAluno />} />
              {/* painel público da coordenação: senha própria, fora do auth do app */}
              <Route path="/acompanhamento" element={<Acompanhamento />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
              {/* /forms removida junto com PublicForm (FBI legado) */}

              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <RootErrorBoundary scope="dashboard">
                      <AppDashboard />
                    </RootErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/pending"
                element={
                  <ProtectedRoute allowPending>
                    <Pending />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/conta"
                element={
                  <ProtectedRoute allowPending>
                    <AccountSettings />
                  </ProtectedRoute>
                }
              />
              {/* rotas /app/prework, /app/missoes e /app/entregas removidas junto com páginas legadas */}
              <Route
                path="/app/eletivas"
                element={
                  <ProtectedRoute>
                    <MinhasEletivas />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/eletiva/:slug"
                element={
                  <ProtectedRoute>
                    <RootErrorBoundary scope="eletiva-home">
                      <EletivaHome />
                    </RootErrorBoundary>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/trilhas"
                element={
                  <ProtectedRoute>
                    <Trilhas />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/notificacoes"
                element={
                  <ProtectedRoute>
                    <Notificacoes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/app/glossario"
                element={
                  <ProtectedRoute>
                    <Glossario />
                  </ProtectedRoute>
                }
              />
              {/* nada aqui — rotas admin foram movidas pra baixo, dentro do AdminLayout */}

              <Route
                path="/app/eletiva/:slug/marco/:trail"
                element={
                  <ProtectedRoute>
                    <Marco />
                  </ProtectedRoute>
                }
              />
              {/* rota canônica: escopada por slug da eletiva */}
              <Route
                path="/app/eletiva/:slug/modulo/:number"
                element={
                  <ProtectedRoute>
                    <RootErrorBoundary scope="modulo">
                      <Modulo />
                    </RootErrorBoundary>
                  </ProtectedRoute>
                }
              />
              {/* certificado por eletiva: liberado só com 100% de conclusão (gate na própria página) */}
              <Route
                path="/app/eletiva/:slug/certificado"
                element={
                  <ProtectedRoute>
                    <RootErrorBoundary scope="certificado-eletiva">
                      <CertificadoEletiva />
                    </RootErrorBoundary>
                  </ProtectedRoute>
                }
              />
              {/* rota legada sem slug: continua funcional, resolve via useActiveEletiva */}
              <Route
                path="/app/modulo/:number"
                element={
                  <ProtectedRoute>
                    <RootErrorBoundary scope="modulo">
                      <Modulo />
                    </RootErrorBoundary>
                  </ProtectedRoute>
                }
              />
              {/* rota /app/carta removida junto com MinhaCarta legada */}

              {/* /app/tutorial, /app/inicio, /app/onboarding removidas junto com páginas legadas */}
              {/* rotas do hub: HubLayout garante MobileNav + ChoraBotFab + paddingBottom: var(--mobile-nav-h) */}
              <Route
                element={
                  <ProtectedRoute>
                    <HubLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/app/hub" element={<HubIndex />} />
                <Route path="/app/hub/materiais" element={<HubMateriais />} />
                {/* rotas legadas do hub (galeria, projetos, ranking, album, turma, builder) removidas */}
                {/* tutor ia: rota canônica é /app/tutor. /app/chora-bot é alias legado
                    que redireciona pra não quebrar bookmarks antigos. */}
                <Route path="/app/tutor" element={<TutorPage />} />
                <Route path="/app/chora-bot" element={<Navigate to="/app/tutor" replace />} />
              </Route>
              {/* rotas /app/feedback-final, /app/certificado e /app/dinamica/carta-futuro removidas junto com as páginas legadas */}


              {/* shell admin com sidebar + command palette */}
              <Route
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route path="/admin" element={<AdminHome />} />
                <Route path="/admin/risco" element={<AdminRisco />} />
                <Route path="/admin/fluxo" element={<AdminFluxo />} />
                <Route path="/admin/notificacoes" element={<AdminNotificacoes />} />
                <Route path="/admin/turma/:courseId" element={<AdminTurma />} />
                <Route path="/admin/aluno/:userId" element={<AdminStudentProfile />} />
                <Route path="/admin/aula/:n" element={<AdminAula />} />
                <Route path="/admin/entregas" element={<AdminEntregas />} />
                <Route path="/admin/projetos" element={<AdminProjetos />} />
                <Route path="/admin/turmas" element={<AdminTurmas />} />
                <Route path="/admin/certificados" element={<AdminCertificados />} />
                <Route path="/admin/turmas/:cohortId/relatorio" element={<AdminTurmaRelatorio />} />
                <Route path="/admin/pulso" element={<AdminPulso />} />
                <Route path="/admin/correcoes" element={<Navigate to="/admin/entregas" replace />} />
                <Route path="/admin/respostas" element={<AdminRespostas />} />
                <Route path="/admin/videos" element={<AdminVideos />} />

                <Route path="/admin/eletiva/:slug/modulos" element={<AdminEletivaModulos />} />
                <Route path="/admin/eletiva/:slug/modulo/:number" element={<AdminModuloDetalhe />} />
                <Route path="/admin/eletiva/:slug/avaliacoes" element={<AdminAvaliacaoModulos />} />
                <Route path="/admin/:tab" element={<AdminFbi />} />
              </Route>

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
