import { act, render, screen } from "@testing-library/react";
import { RecoverPassword } from "@/features/authentication";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { supabase } from "@/../supabase/supabase";

/* - Mock do router do Next - */

const { replaceMock } = vi.hoisted(() => ({ replaceMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

const renderComponent = () => render(<RecoverPassword />);

vi.mock("@/../supabase/supabase", () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: vi.fn(() => Promise.resolve({ error: null })),
      updateUser: vi.fn(() => Promise.resolve({ data: {}, error: null })),
      onAuthStateChange: vi.fn((cb: (event: string) => void) => {
        (globalThis as any).__recoveryAuthCb = cb;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      }),
    },
  },
}));

afterEach(() => {
  vi.clearAllMocks();
  delete (globalThis as any).__recoveryAuthCb;
});

test("should render Finanzy's Logo", () => {
  renderComponent();

  expect(screen.getByAltText("Logo")).toBeInTheDocument();
});

test("should render a title with the text 'Recupere sua senha'", () => {
  renderComponent();

  expect(
    screen.getByRole("heading", { name: "Recupere sua senha" }),
  ).toBeInTheDocument();
});

test("should render the 'Email' input and allow the user to type on it", async () => {
  renderComponent();

  const emailInput = screen.getByPlaceholderText("seu@email.com");

  await userEvent.type(emailInput, "useremail@gmail.com");
  expect(emailInput).toHaveValue("useremail@gmail.com");
});

test("should render a button to allow the user to send the email", () => {
  renderComponent();

  const sendEmailButton = screen.getByRole("button", { name: "Enviar Email" });

  expect(sendEmailButton).not.toBeDisabled();
  expect(sendEmailButton).toBeInTheDocument();
});

test("should call supabase resetPasswordForEmail with correct data and clear input", async () => {
  renderComponent();

  const emailInput = screen.getByPlaceholderText("seu@email.com");
  const sendEmailButton = screen.getByRole("button", { name: "Enviar Email" });

  await userEvent.type(emailInput, "useremail@gmail.com");
  await userEvent.click(sendEmailButton);

  expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
    "useremail@gmail.com",
    { redirectTo: `${window.location.origin}/recuperar-senha` },
  );
  expect(emailInput).toHaveValue("");
});

test("should show error if email field is empty", async () => {
  renderComponent();

  await userEvent.click(screen.getByRole("button", { name: "Enviar Email" }));

  expect(
    await screen.findByText("Digite um endereço de email válido."),
  ).toBeInTheDocument();
});

test("should show error if email format is invalid", async () => {
  renderComponent();

  await userEvent.type(
    screen.getByPlaceholderText("seu@email.com"),
    "useremail.com",
  );
  await userEvent.click(screen.getByRole("button", { name: "Enviar Email" }));

  expect(
    await screen.findByText("Digite um endereço de email válido."),
  ).toBeInTheDocument();
});

test("should show error if supabase returns an error", async () => {
  vi.mocked(supabase.auth.resetPasswordForEmail).mockResolvedValueOnce({
    data: {},
    error: { message: "Error" } as any,
  });

  renderComponent();

  await userEvent.type(
    screen.getByPlaceholderText("seu@email.com"),
    "useremail@gmail.com",
  );
  await userEvent.click(screen.getByRole("button", { name: "Enviar Email" }));

  expect(
    await screen.findByText("Erro ao tentar enviar email."),
  ).toBeInTheDocument();
});

test("should switch to new password form on PASSWORD_RECOVERY and call updateUser", async () => {
  renderComponent();

  act(() => {
    (globalThis as any).__recoveryAuthCb("PASSWORD_RECOVERY");
  });

  expect(
    screen.getByRole("heading", { name: "Defina sua nova senha" }),
  ).toBeInTheDocument();

  await userEvent.type(screen.getByPlaceholderText("Nova senha"), "nova123");
  await userEvent.type(
    screen.getByPlaceholderText("Confirme a nova senha"),
    "nova123",
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Redefinir Senha" }),
  );

  expect(supabase.auth.updateUser).toHaveBeenCalledWith({
    password: "nova123",
  });
  expect(replaceMock).toHaveBeenCalledWith("/");
});

test("should render a link with the text 'Voltar para a tela de Login'", () => {
  renderComponent();

  expect(screen.getByText("Voltar para a tela de Login")).toBeInTheDocument();
});

test("should redirect the user to login page upon click", () => {
  renderComponent();

  const loginLink = screen.getByText("Voltar para a tela de Login");

  expect(loginLink.closest("a")).toHaveAttribute("href", "/");
});
