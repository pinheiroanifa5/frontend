// tina/config.ts
import { defineConfig, LocalAuthProvider } from "tinacms";
var config_default = defineConfig({
  branch: "main",
  authProvider: new LocalAuthProvider(),
  contentApiUrlOverride: "/api/tina/gql",
  build: {
    outputFolder: "admin",
    publicFolder: "public"
  },
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public"
    }
  },
  schema: {
    collections: [
      {
        name: "loginPage",
        label: "P\xE1gina de Login",
        path: "content",
        format: "json",
        ui: {
          allowedActions: { create: false, delete: false }
        },
        match: { include: "login" },
        fields: [
          {
            type: "string",
            name: "brandTagline",
            label: "Tagline da marca (ex: PERITAGEM AUTO)"
          },
          {
            type: "string",
            name: "heroTitle",
            label: "T\xEDtulo principal (lado esquerdo)"
          },
          {
            type: "string",
            name: "heroDescription",
            label: "Descri\xE7\xE3o (lado esquerdo)",
            ui: { component: "textarea" }
          },
          {
            type: "string",
            name: "formTitle",
            label: "T\xEDtulo do formul\xE1rio"
          },
          {
            type: "string",
            name: "formSubtitle",
            label: "Subt\xEDtulo do formul\xE1rio"
          },
          {
            type: "string",
            name: "emailLabel",
            label: "Label do campo utilizador/email"
          },
          {
            type: "string",
            name: "emailPlaceholder",
            label: "Placeholder do email"
          },
          {
            type: "string",
            name: "passwordLabel",
            label: "Label da palavra-passe"
          },
          {
            type: "string",
            name: "forgotPassword",
            label: "Texto 'Esqueceu a senha'"
          },
          {
            type: "string",
            name: "submitButton",
            label: "Texto do bot\xE3o de login"
          },
          {
            type: "string",
            name: "demoButton",
            label: "Texto do bot\xE3o demonstra\xE7\xE3o"
          },
          {
            type: "string",
            name: "footer",
            label: "Texto do rodap\xE9"
          }
        ]
      },
      {
        name: "dashboardPage",
        label: "Dashboard",
        path: "content",
        format: "json",
        ui: {
          allowedActions: { create: false, delete: false }
        },
        match: { include: "dashboard" },
        fields: [
          {
            type: "string",
            name: "welcomePrefix",
            label: "Texto de boas-vindas"
          },
          {
            type: "string",
            name: "subtitle",
            label: "Subt\xEDtulo da p\xE1gina"
          },
          {
            type: "string",
            name: "card1Title",
            label: "Cart\xE3o 1: T\xEDtulo"
          },
          {
            type: "string",
            name: "card1Description",
            label: "Cart\xE3o 1: Descri\xE7\xE3o",
            ui: { component: "textarea" }
          },
          {
            type: "string",
            name: "card2Title",
            label: "Cart\xE3o 2: T\xEDtulo"
          },
          {
            type: "string",
            name: "card2Description",
            label: "Cart\xE3o 2: Descri\xE7\xE3o",
            ui: { component: "textarea" }
          }
        ]
      }
    ]
  }
});
export {
  config_default as default
};
