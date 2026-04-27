/**
 * Camada de serviço para comunicação com o backend Odoo.
 *
 * Todas as chamadas passam pelo proxy Next.js (/api/odoo/...)
 * que redireciona para http://localhost:8069/...
 * A autenticação é mantida via cookie de sessão Odoo (session_id).
 */

import type { WizardData, Process, User } from "@/types";

const PROXY = "/api/odoo";
const API = `${PROXY}/portal-perito/api`;

// ─── Cache da base de dados Odoo ────────────────────────────────────────────
let _dbName: string | null = null;

async function getDbName(): Promise<string> {
  if (_dbName) return _dbName;
  try {
    const res = await fetch(`${API}/config`);
    const json = await res.json();
    _dbName = json.db ?? "odoo19";
  } catch {
    _dbName = "odoo19";
  }
  return _dbName!;
}

// ─── Fetch base com tratamento de erros ─────────────────────────────────────
async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      message = body.error ?? message;
    } catch { /* ignora */ }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ─── AUTENTICAÇÃO ────────────────────────────────────────────────────────────

export interface OdooSessionResult {
  uid: number;
  name: string;
  username: string;
  partner_display_name?: string;
}

/**
 * Autentica no Odoo via JSON-RPC.
 * Ao ter sucesso, o browser recebe o cookie `session_id` automaticamente.
 */
export async function loginOdoo(
  login: string,
  password: string
): Promise<OdooSessionResult> {
  const db = await getDbName();

  const res = await fetch(`${PROXY}/web/session/authenticate`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "call",
      params: { db, login, password },
    }),
  });

  const json = await res.json();

  if (json.error) {
    throw new Error(
      json.error?.data?.message ?? json.error?.message ?? "Erro de autenticação"
    );
  }
  if (!json.result?.uid) {
    throw new Error("Credenciais inválidas");
  }

  return json.result as OdooSessionResult;
}

/**
 * Termina a sessão Odoo.
 */
export async function logoutOdoo(): Promise<void> {
  await fetch(`${PROXY}/web/session/destroy`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "call", params: {} }),
  });
}

// ─── UTILIZADOR ─────────────────────────────────────────────────────────────

export interface OdooUser {
  id: number;
  name: string;
  email: string;
  login: string;
  role: "perito" | "coordenador" | "regulacao" | "admin";
}

export async function getMe(): Promise<OdooUser> {
  return apiFetch<OdooUser>("/me");
}

export function odooUserToAppUser(u: OdooUser): User {
  return {
    email: u.email || u.login,
    nome: u.name,
    role: u.role === "coordenador" || u.role === "admin" ? "gestor" : "perito",
  };
}

// ─── MATRÍCULA ───────────────────────────────────────────────────────────────

export interface MatriculaData {
  marca?: string;
  modelo?: string;
  ano?: string;
  cor?: string;
  chassi?: string;
  proprietario?: string;
  nif?: string;
}

export async function getMatricula(
  matricula: string
): Promise<{ error: string | null; data: MatriculaData | null }> {
  return apiFetch(`/matricula/${encodeURIComponent(matricula)}`);
}

// ─── PROCESSOS ───────────────────────────────────────────────────────────────

export async function getProcessos(): Promise<Process[]> {
  return apiFetch<Process[]>("/processos");
}

export async function getProcesso(id: number): Promise<Process> {
  return apiFetch<Process>(`/processos/${id}`);
}

export async function createProcesso(data: WizardData): Promise<Process> {
  return apiFetch<Process>("/processos", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateProcesso(
  id: number,
  data: WizardData
): Promise<Process> {
  return apiFetch<Process>(`/processos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteProcesso(id: number): Promise<void> {
  await apiFetch<{ success: boolean }>(`/processos/${id}`, {
    method: "DELETE",
  });
}

export async function enviarProcesso(
  id: number,
  destino: "coordenador" | "regulacao"
): Promise<Process> {
  return apiFetch<Process>(`/processos/${id}/enviar`, {
    method: "POST",
    body: JSON.stringify({ destino }),
  });
}
