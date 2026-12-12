import "@testing-library/jest-dom";
import { vi } from "vitest";

/* - Router estável: um objeto novo a cada render dispararia efeitos em loop - */

const { routerMock, searchParamsMock } = vi.hoisted(() => ({
  routerMock: {
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  },
  searchParamsMock: new URLSearchParams(),
}));

/* - Stub global do App Router: componentes client usam next/navigation - */

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
  usePathname: () => "/",
  useSearchParams: () => searchParamsMock,
  useParams: () => ({}),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));
