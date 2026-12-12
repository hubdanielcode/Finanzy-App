import { vi } from "vitest";
import { supabase } from "@/../supabase/supabase";
import { syncTransactionsFromBank } from "@/features/transactions/services/pluggyService";

vi.mock("@/../supabase/supabase", () => ({
  supabase: {
    auth: {
      getUser: vi.fn(() =>
        Promise.resolve({
          data: { user: { id: "user-123" } },
          error: null,
        }),
      ),
    },
    functions: {
      invoke: vi.fn(() =>
        Promise.resolve({
          data: { syncedCount: 1 },
          error: null,
        }),
      ),
    },
  },
}));

afterEach(() => {
  vi.clearAllMocks();
});

test("should throw an error if user is not authenticated", async () => {
  vi.mocked(supabase.auth.getUser).mockResolvedValueOnce({
    data: { user: null },
    error: null,
  } as any);

  await expect(syncTransactionsFromBank("account-123")).rejects.toThrow(
    "Usuário não autenticado.",
  );
  expect(supabase.functions.invoke).not.toHaveBeenCalled();
});

test("should invoke pluggy-sync Edge Function with sync-transactions action and accountId", async () => {
  await syncTransactionsFromBank("account-123");

  expect(supabase.functions.invoke).toHaveBeenCalledWith("pluggy-sync", {
    body: { action: "sync-transactions", accountId: "account-123" },
  });
});

test("should throw an error when pluggy-sync Edge Function returns an error", async () => {
  vi.mocked(supabase.functions.invoke).mockResolvedValueOnce({
    data: null,
    error: new Error("Edge Function error"),
  } as any);

  await expect(syncTransactionsFromBank("account-123")).rejects.toThrow(
    "Falha ao sincronizar transações com a Pluggy",
  );
});
