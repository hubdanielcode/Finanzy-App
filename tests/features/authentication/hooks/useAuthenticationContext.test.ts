import { renderHook, waitFor } from "@testing-library/react";
import { AuthenticationProvider } from "@/features/authentication/context/AuthenticationContext";
import { useAuthenticationContext } from "@/features/authentication/hooks/useAuthenticationContext";
import { vi } from "vitest";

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
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } },
      })),
    },
    from: vi.fn(() => ({
      select: selectMock,
    })),
  },
}));

afterEach(() => {
  vi.clearAllMocks();
});

test("should return user name from AuthenticationProvider", async () => {
  const { result } = renderHook(() => useAuthenticationContext(), {
    wrapper: AuthenticationProvider,
  });

  await waitFor(() => {
    expect(result.current.name).toBe("John Doe");
  });
});

test("should throw error when hook is used outside of provider", () => {
  expect(() => renderHook(() => useAuthenticationContext())).toThrow(
    "useAuthenticationContext must be used within a AuthenticationProvider",
  );
});
