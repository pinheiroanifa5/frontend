import { defineConfig, LocalAuthProvider } from "tinacms";

export default defineConfig({
  branch: "main",
  authProvider: new LocalAuthProvider(),
  contentApiUrlOverride: "/api/tina/gql",
  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public",
    },
  },
  schema: {
    collections: [
      {
        name: "loginPage",
        label: "Página de Login",
        path: "content",
        format: "json",
        ui: {
          allowedActions: { create: false, delete: false },
        },
        match: { include: "login" },
        fields: [
          {
            type: "string",
            name: "brandTagline",
            label: "Tagline da marca (ex: PERITAGEM AUTO)",
          },
          {
            type: "string",
            name: "heroTitle",
            label: "Título principal (lado esquerdo)",
          },
          {
            type: "string",
            name: "heroDescription",
            label: "Descrição (lado esquerdo)",
            ui: { component: "textarea" },
          },
          {
            type: "string",
            name: "formTitle",
            label: "Título do formulário",
          },
          {
            type: "string",
            name: "formSubtitle",
            label: "Subtítulo do formulário",
          },
          {
            type: "string",
            name: "emailLabel",
            label: "Label do campo utilizador/email",
          },
          {
            type: "string",
            name: "emailPlaceholder",
            label: "Placeholder do email",
          },
          {
            type: "string",
            name: "passwordLabel",
            label: "Label da palavra-passe",
          },
          {
            type: "string",
            name: "forgotPassword",
            label: "Texto 'Esqueceu a senha'",
          },
          {
            type: "string",
            name: "submitButton",
            label: "Texto do botão de login",
          },
          {
            type: "string",
            name: "demoButton",
            label: "Texto do botão demonstração",
          },
          {
            type: "string",
            name: "footer",
            label: "Texto do rodapé",
          },
        ],
      },
      {
        name: "dashboardPage",
        label: "Dashboard",
        path: "content",
        format: "json",
        ui: {
          allowedActions: { create: false, delete: false },
        },
        match: { include: "dashboard" },
        fields: [
          {
            type: "string",
            name: "welcomePrefix",
            label: "Texto de boas-vindas",
          },
          {
            type: "string",
            name: "subtitle",
            label: "Subtítulo da página",
          },
          {
            type: "string",
            name: "card1Title",
            label: "Cartão 1: Título",
          },
          {
            type: "string",
            name: "card1Description",
            label: "Cartão 1: Descrição",
            ui: { component: "textarea" },
          },
          {
            type: "string",
            name: "card2Title",
            label: "Cartão 2: Título",
          },
          {
            type: "string",
            name: "card2Description",
            label: "Cartão 2: Descrição",
            ui: { component: "textarea" },
          },
        ],
      },
    ],
  },
});
