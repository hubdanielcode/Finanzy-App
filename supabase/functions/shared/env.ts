/* - Lê uma variável de ambiente obrigatória e falha com mensagem clara - */

export const requireEnv = (name: string): string => {
  const value = Deno.env.get(name);

  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${name}`);
  }

  return value;
};
