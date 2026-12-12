import { render, screen } from "@testing-library/react";
import { ProtectedRoute } from "@/features/authentication";
import type { Session } from "@supabase/supabase-js";
import { vi } from "vitest";

/* - Estado mutável compartilhado com o mock do contexto - */

const { replaceMock, authState } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  authState: {
    session: null as Session | null,
    isAuthLoading: false,
  },
}));

/* - Mock do router do Next - */

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

/* - Mock do contexto de autenticação - */

vi.mock("@/features/authentication/hooks/useAuthenticationContext", () => ({
  useAuthenticationContext: () => authState,
}));

/* - Sessão fake para simular usuário autenticado - */

const simulatedSession = {
  access_token: "fake-access-token",
  expires_in: 3600,
  refresh_token: "fake-refresh-token",
  token_type: "bearer",
  user: { id: "123" },
} as unknown as Session;

afterEach(() => {
  vi.clearAllMocks();
  authState.session = null;
  authState.isAuthLoading = false;
});

/* - Sem sessão: redireciona e não renderiza o conteúdo - */

test("should redirect user to login page when session is null", () => {
  render(
    <ProtectedRoute>
      <p>Conteúdo protegido</p>
    </ProtectedRoute>,
  );

  expect(replaceMock).toHaveBeenCalledWith("/");
  expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
});

/* - Com sessão: renderiza os filhos - */

test("should render children when session exists", () => {
  authState.session = simulatedSession;

  render(
    <ProtectedRoute>
      <p>Conteúdo protegido</p>
    </ProtectedRoute>,
  );

  expect(screen.getByText("Conteúdo protegido")).toBeInTheDocument();
  expect(replaceMock).not.toHaveBeenCalled();
});

/* - Carregando: mostra o estado de loading e não redireciona - */

test("should show loading state while auth is resolving", () => {
  authState.isAuthLoading = true;

  render(
    <ProtectedRoute>
      <p>Conteúdo protegido</p>
    </ProtectedRoute>,
  );

  expect(screen.getByText("Carregando...")).toBeInTheDocument();
  expect(screen.queryByText("Conteúdo protegido")).not.toBeInTheDocument();
  expect(replaceMock).not.toHaveBeenCalled();
});
