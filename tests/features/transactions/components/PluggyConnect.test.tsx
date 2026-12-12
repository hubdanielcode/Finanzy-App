import { render } from "@testing-library/react";
import { vi, beforeEach } from "vitest";
import { PluggyConnect } from "@/features/transactions/components/PluggyConnect";

const { mockInvoke, mockWidgetInit, mockWidgetDestroy, mockPluggyConnectSDK } =
  vi.hoisted(() => {
    const mockWidgetInit = vi.fn();
    const mockWidgetDestroy = vi.fn();
    const mockPluggyConnectSDK = vi.fn().mockImplementation(function (
      this: any,
      config: Record<string, Function>,
    ) {
      Object.assign(this, config);
      this.init = mockWidgetInit;
      this.destroy = mockWidgetDestroy;
    });

    return {
      mockInvoke: vi.fn(),
      mockWidgetInit,
      mockWidgetDestroy,
      mockPluggyConnectSDK,
    };
  });

vi.mock("../../../../supabase/supabase", () => ({
  supabase: {
    functions: { invoke: mockInvoke },
  },
}));

vi.mock("pluggy-connect-sdk", () => ({
  PluggyConnect: mockPluggyConnectSDK,
}));

const defaultProps = {
  onSuccess: vi.fn(),
  onError: vi.fn(),
  onClose: vi.fn(),
};

const mockSuccessAuth = (overrides = {}) => {
  mockInvoke.mockResolvedValueOnce({
    data: { connectToken: "token-123", ...overrides },
    error: null,
  });
};

const captureSDKCallbacks = () => {
  let capturedConfig: Record<string, Function> = {};
  mockPluggyConnectSDK.mockImplementation(function (
    this: any,
    config: Record<string, Function>,
  ) {
    capturedConfig = config;
    this.init = mockWidgetInit;
    this.destroy = mockWidgetDestroy;
  });
  return () => capturedConfig;
};

beforeEach(() => {
  vi.clearAllMocks();
  mockPluggyConnectSDK.mockImplementation(function (this: any) {
    this.init = mockWidgetInit;
    this.destroy = mockWidgetDestroy;
  });
});

test("should call onError when pluggy-auth invoke returns an error", async () => {
  mockInvoke.mockResolvedValueOnce({ data: null, error: new Error("falhou") });

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => {
    expect(defaultProps.onError).toHaveBeenCalledWith(
      "Erro ao obter connectToken!",
    );
  });

  expect(mockWidgetInit).not.toHaveBeenCalled();
});

test("should call onError when connectToken is missing", async () => {
  mockInvoke.mockResolvedValueOnce({ data: {}, error: null });

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => {
    expect(defaultProps.onError).toHaveBeenCalledWith(
      "Erro ao obter connectToken!",
    );
  });
});

test("should initialize widget with the connectToken and destroy on unmount", async () => {
  mockSuccessAuth();

  const { unmount } = render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => {
    expect(mockPluggyConnectSDK).toHaveBeenCalledWith(
      expect.objectContaining({ connectToken: "token-123" }),
    );
    expect(mockWidgetInit).toHaveBeenCalledTimes(1);
  });

  unmount();
  expect(mockWidgetDestroy).toHaveBeenCalledTimes(1);
});

test("should call onError when widget triggers error callback", async () => {
  mockSuccessAuth();
  const getCallbacks = captureSDKCallbacks();

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => expect(mockWidgetInit).toHaveBeenCalled());

  getCallbacks().onError({ message: "erro do widget" });

  expect(defaultProps.onError).toHaveBeenCalledWith("erro do widget");
});

test("should call onClose when widget triggers close callback", async () => {
  mockSuccessAuth();
  const getCallbacks = captureSDKCallbacks();

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => expect(mockWidgetInit).toHaveBeenCalled());

  getCallbacks().onClose();

  expect(defaultProps.onClose).toHaveBeenCalled();
});

test("should resolve account via pluggy-sync Edge Function on widget success", async () => {
  mockSuccessAuth();
  mockInvoke.mockResolvedValueOnce({
    data: { accountId: "acc-checking" },
    error: null,
  });
  const getCallbacks = captureSDKCallbacks();

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => expect(mockWidgetInit).toHaveBeenCalled());

  await getCallbacks().onSuccess({ item: { id: "item-1" } });

  expect(mockInvoke).toHaveBeenCalledWith("pluggy-sync", {
    body: { action: "resolve-account", itemId: "item-1" },
  });
  expect(defaultProps.onSuccess).toHaveBeenCalledWith("acc-checking");
});

test("should call onError when pluggy-sync fails to resolve account", async () => {
  mockSuccessAuth();
  mockInvoke.mockResolvedValueOnce({
    data: null,
    error: new Error("sync failed"),
  });
  const getCallbacks = captureSDKCallbacks();

  render(<PluggyConnect {...defaultProps} />);

  await vi.waitFor(() => expect(mockWidgetInit).toHaveBeenCalled());

  await getCallbacks().onSuccess({ item: { id: "item-2" } });

  expect(defaultProps.onError).toHaveBeenCalledWith(
    "Erro ao conectar conta bancária!",
  );
  expect(defaultProps.onSuccess).not.toHaveBeenCalled();
});
