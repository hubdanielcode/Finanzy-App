import { act, render, screen, waitFor } from "@testing-library/react";
import { AuthenticationProvider } from "@/features/authentication/context/AuthenticationContext";
import { useAuthenticationContext } from "@/features/authentication";
import { vi } from "vitest";

const TestConsumer = () => {
  const { name } = useAuthenticationContext();
  return <span data-testid="name">{name}</span>;
};

const renderProvider = () =>
  render(
    <AuthenticationProvider>
      <TestConsumer />
    </AuthenticationProvider>,
  );

const { selectMock, insertMock, unsubscribeMock, getAuthCallback } = vi.hoisted(() => {
  let authCallback: ((event: string, session: any) => void) | null = null;
  const unsubscribeMock = vi.fn();
  const insertMock = vi.fn(() => Promise.resolve({ error: null }));

  const selectMock = vi.fn(() => ({
    eq: vi.fn(() => ({
      single: vi.fn(() =>
        Promise.resolve({
          data: { name: "John Doe" },
          error: null,
        }),
      ),
    })),
  }));

  return {
    selectMock,
    insertMock,
    unsubscribeMock,
    setAuthCallback: (cb: (event: string, session: any) => void) => {
      authCallback = cb;
    },
    getAuthCallback: () => authCallback,
  };
});

vi.mock("@/../supabase/supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn(() =>
        Promise.resolve({
          data: {
            session: {
              user: { id: "123" },
            },
          },
          error: null,
        }),
      ),
      onAuthStateChange: vi.fn((cb: (event: string, session: any) => void) => {
        (globalThis as any).__authCallback = cb;
        return { data: { subscription: { unsubscribe: unsubscribeMock } } };
      }),
    },
    from: vi.fn(() => ({
      select: selectMock,
      insert: insertMock,
    })),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  delete (globalThis as any).__authCallback;
});

test("should fetch and display user name from active session", async () => {
  renderProvider();

  await waitFor(() => {
    expect(screen.getByTestId("name")).toHaveTextContent("John Doe");
  });
});

test("should leave name empty when there is no active session", async () => {
  const { supabase } = await import("@/../supabase/supabase");

  vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
    data: { session: null },
    error: null,
  } as any);

  renderProvider();

  await waitFor(() => {
    expect(supabase.auth.getSession).toHaveBeenCalled();
  });

  expect(screen.getByTestId("name")).toHaveTextContent("");
  expect(supabase.from).not.toHaveBeenCalled();
});

test("should update name on SIGNED_IN and clear name on SIGNED_OUT", async () => {
  const { supabase } = await import("@/../supabase/supabase");

  vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
    data: { session: null },
    error: null,
  } as any);

  renderProvider();

  await waitFor(() => {
    expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
  });

  const authCallback = (globalThis as any).__authCallback ?? getAuthCallback();
  await act(async () => {
    authCallback("SIGNED_IN", { user: { id: "123" } });
  });

  await waitFor(() => {
    expect(screen.getByTestId("name")).toHaveTextContent("John Doe");
  });

  await act(async () => {
    authCallback("SIGNED_OUT", null);
  });

  await waitFor(() => {
    expect(screen.getByTestId("name")).toHaveTextContent("");
  });
});

test("should unsubscribe auth listener on unmount", async () => {
  const { unmount } = renderProvider();

  await waitFor(() => {
    expect(screen.getByTestId("name")).toHaveTextContent("John Doe");
  });

  unmount();
  expect(unsubscribeMock).toHaveBeenCalledTimes(1);
});

test("should create the profile from auth metadata when it is missing", async () => {
  const { supabase } = await import("@/../supabase/supabase");

  vi.mocked(supabase.auth.getSession).mockResolvedValueOnce({
    data: {
      session: {
        user: {
          id: "new-user",
          email: "new@example.com",
          user_metadata: { name: "Nova Pessoa" },
        },
      },
    },
    error: null,
  } as any);

  vi.mocked(supabase.from).mockImplementationOnce(
    () =>
      ({
        select: () => ({
          eq: () => ({
            single: () =>
              Promise.resolve({
                data: null,
                error: { code: "PGRST116", message: "no rows" },
              }),
          }),
        }),
        insert: insertMock,
      }) as any,
  );

  renderProvider();

  await waitFor(() => {
    expect(screen.getByTestId("name")).toHaveTextContent("Nova Pessoa");
  });

  expect(insertMock).toHaveBeenCalledWith([
    {
      user_id: "new-user",
      email: "new@example.com",
      name: "Nova Pessoa",
      has_seen_welcome: false,
    },
  ]);
});
