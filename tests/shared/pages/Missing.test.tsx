import { render, screen } from "@testing-library/react";
import { Missing } from "@/shared";

/* - Testando o título - */

test("should render a title with the text '404'", () => {
  render(<Missing />);

  expect(screen.getByText("404")).toBeInTheDocument();
});

/* - Testando o sub-título - */

test("should render a paragraph with the text 'Página não encontrada'", () => {
  render(<Missing />);

  expect(screen.getByText("Página não encontrada")).toBeInTheDocument();
});

/* - Testando o botão de voltar para a página de login - */

test("should render a button with the text 'Voltar para a tela de Login'", () => {
  render(<Missing />);

  expect(screen.getByText("Voltar para a tela de Login")).toBeInTheDocument();
});

test("should link back to the sign in page", () => {
  render(<Missing />);

  const redirectLink = screen.getByRole("link", {
    name: /voltar para a tela de login/i,
  });

  expect(redirectLink).toHaveAttribute("href", "/");
});
