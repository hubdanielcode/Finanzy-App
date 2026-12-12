import { render, screen } from "@testing-library/react";
import { Login } from "@/features/authentication";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { supabase, setRememberMePreference } from "@/../supabase/supabase";

/* - Mock do router do Next - */

const { replaceMock } = vi.hoisted(() => ({ replaceMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

const renderComponent = () => render(<Login />);

/* - Digitação sem delay entre teclas: evita flakiness em máquinas lentas - */

const type = (element: HTMLElement, text: string) =>
  userEvent.type(element, text, { delay: null });

vi.mock("@/../supabase/supabase", () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(() =>
        Promise.resolve({
          data: { user: { id: "123" }, session: {} },
          error: null,
        }),
      ),
    },
  },
  setRememberMePreference: vi.fn(),
}));

vi.mock("@/shared", () => ({
  masks: {
    email: (value: string) => value,
  },
  regex: {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
}));

afterEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});

test("should call setRememberMe(false) and supabase signInWithPassword with correct data", async () => {
  renderComponent();

  const emailInput = screen.getByPlaceholderText("seu@email.com");
  const passwordInput = screen.getByPlaceholderText("••••••");
  const signInButton = screen.getByRole("button", { name: /Entrar/i });

  await type(emailInput, "user@gmail.com");
  await type(passwordInput, "userpassword");
  await userEvent.click(signInButton);

  expect(setRememberMePreference).toHaveBeenCalledWith(false);
  expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
    email: "user@gmail.com",
    password: "userpassword",
  });
});

test("should call setRememberMe(true) and persist rememberedEmail when checkbox is checked", async () => {
  renderComponent();

  await type(
    screen.getByPlaceholderText("seu@email.com"),
    "user@gmail.com",
  );
  await type(screen.getByPlaceholderText("••••••"), "userpassword");
  await userEvent.click(screen.getByRole("checkbox"));
  await userEvent.click(screen.getByRole("button", { name: /Entrar/i }));

  expect(setRememberMePreference).toHaveBeenCalledWith(true);
  expect(localStorage.getItem("rememberedEmail")).toBe("user@gmail.com");
});

test("should render Finanzy's Logo", () => {
  renderComponent();

  expect(screen.getByAltText("Logo")).toBeInTheDocument();
});

test("should render a title with the text 'Entrar'", () => {
  renderComponent();

  expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
});

test("should render the 'Email' input and allow the user to type on it", async () => {
  renderComponent();

  const emailInput = screen.getByPlaceholderText("seu@email.com");

  await type(emailInput, "user@gmail.com");
  expect(emailInput).toHaveValue("user@gmail.com");
});

test("should toggle password visibility between password and text", async () => {
  renderComponent();

  const passwordInput = screen.getByPlaceholderText("••••••");
  const toggleButton = screen.getByLabelText("Toggle Password Visibility Login");

  expect(passwordInput).toHaveAttribute("type", "password");
  await type(passwordInput, "userpassword");
  expect(passwordInput).toHaveValue("userpassword");

  await userEvent.click(toggleButton);
  expect(passwordInput).toHaveAttribute("type", "text");
});

test("should render the remember me checkbox unchecked by default", () => {
  renderComponent();

  const rememberMeCheckbox = screen.getByRole("checkbox");
  expect(rememberMeCheckbox).not.toBeChecked();
});

test("should allow the user to check the remember me checkbox", async () => {
  renderComponent();

  const rememberMeCheckbox = screen.getByRole("checkbox");

  await userEvent.click(rememberMeCheckbox);
  expect(rememberMeCheckbox).toBeChecked();
});

test("should render a button to allow the user to sign in", () => {
  renderComponent();

  const signInButton = screen.getByRole("button", { name: /Entrar/i });

  expect(signInButton).toBeInTheDocument();
  expect(signInButton).not.toBeDisabled();
});

test("should navigate to /pagina-principal after successful sign in", async () => {
  renderComponent();

  await type(
    screen.getByPlaceholderText("seu@email.com"),
    "user@gmail.com",
  );
  await type(screen.getByPlaceholderText("••••••"), "userpassword");
  await userEvent.click(screen.getByRole("button", { name: /Entrar/i }));

  expect(replaceMock).toHaveBeenCalledWith("/pagina-principal");
});

test("should show error if one or more fields are empty", async () => {
  renderComponent();

  await userEvent.click(screen.getByRole("button", { name: /Entrar/i }));

  expect(
    await screen.findByText("Preencha todos os campos."),
  ).toBeInTheDocument();
});

test("should show error if password is not bound to email", async () => {
  vi.mocked(supabase.auth.signInWithPassword).mockResolvedValueOnce({
    data: { user: null, session: null },
    error: { message: "Invalid login credentials" } as any,
  });

  renderComponent();

  await type(
    screen.getByPlaceholderText("seu@email.com"),
    "user@gmail.com",
  );
  await type(screen.getByPlaceholderText("••••••"), "wrongpassword");
  await userEvent.click(screen.getByRole("button", { name: /Entrar/i }));

  expect(
    await screen.findByText("Email ou senha inválidos."),
  ).toBeInTheDocument();
});

test("should show error if email format is invalid", async () => {
  renderComponent();

  await type(
    screen.getByPlaceholderText("seu@email.com"),
    "emailinvalido",
  );
  await type(screen.getByPlaceholderText("••••••"), "123456");
  await userEvent.click(screen.getByRole("button", { name: /Entrar/i }));

  expect(
    await screen.findByText("Formato de email inválido."),
  ).toBeInTheDocument();
});

test("should render a link with the text 'Esqueci minha senha'", () => {
  renderComponent();

  expect(screen.getByText("Esqueci minha senha")).toBeInTheDocument();
});

test("should redirect the user to recover password page upon click", () => {
  renderComponent();

  const recoverLink = screen.getByText("Esqueci minha senha");

  expect(recoverLink.closest("a")).toHaveAttribute("href", "/recuperar-senha");
});

test("should redirect the user to sign up page upon click", () => {
  renderComponent();

  const signUpLink = screen.getByText("Cadastre-se");

  expect(signUpLink.closest("a")).toHaveAttribute("href", "/cadastro");
});
