"use server";

import { headers } from "next/headers";
import { LOOKUP_BATCH } from "./list";

/**
 * SATU Kemenkeu tools, ported from satu.py: look up employees by NIP (HRIS) and create Nadine
 * recipient groups. The browser can't call service.kemenkeu.go.id itself (CORS), so Maurice's
 * server does, with the Bearer token the user pastes from their own SATU session.
 * Only answers when Maurice is opened on this computer; the token is never stored.
 */

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const HRIS = "https://service.kemenkeu.go.id/hris2/profil/api/Profile";
const GROUP_URL = {
  personal: "https://service.kemenkeu.go.id/nadine-nanas/gateway/Rekam/GroupingPersonal",
  kantor: "https://service.kemenkeu.go.id/nadine-nanas/gateway/Rekam/GroupingUnits",
} as const;

const BROWSER_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:143.0) Gecko/20100101 Firefox/143.0",
  Accept: "application/json, text/plain, */*",
  Origin: "https://satu.kemenkeu.go.id",
  Referer: "https://satu.kemenkeu.go.id/",
};

export type Pegawai = {
  /** The NIP as given, so every input row has a result in the same order. */
  query: string;
  idPegawai: string;
  nama: string;
  nip: string;
  pangkat: string;
  golongan: string;
  esl1: string;
  esl2: string;
  esl3: string;
  esl4: string;
  kodeOrganisasi: string;
  kodeIndukOrganisasi: string;
  kodeSatker: string;
  /** Empty when found with a jabatan; otherwise what went wrong, as satu.py wrote it. */
  note: string;
};

export type LookupResult = { ok: true; rows: Pegawai[]; expired: boolean } | { ok: false; error: string };
export type GroupResult = { ok: true; response: string } | { ok: false; error: string; response?: string };

async function isLocal() {
  return LOCAL_HOST.test((await headers()).get("host") ?? "");
}

/** Accepts the token with or without its "Bearer " prefix. */
const authorization = (token: string) => {
  const trimmed = token.trim();
  return /^bearer\s/i.test(trimmed) ? trimmed : `Bearer ${trimmed}`;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Fetched = { status: number; body: unknown } | { status: "network"; reason: string };

/** GET with up to 5 tries, like satu.py: waits 1, 2, 4, 5 s between them. 401 and other 4xx answers aren't retried. */
async function getJson(url: string, init: RequestInit): Promise<Fetched> {
  let last: Fetched = { status: "network", reason: "no answer" };
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (response.ok) return { status: response.status, body: await response.json() };
      last = { status: response.status, body: null };
      if (response.status < 500 && response.status !== 429) return last;
    } catch (error) {
      last = { status: "network", reason: error instanceof Error ? error.message : String(error) };
    }
    if (attempt < 5) await sleep(Math.min(2 ** (attempt - 1), 5) * 1000);
  }
  return last;
}

const str = (value: unknown) => (value === null || value === undefined ? "" : String(value));
type Json = Record<string, unknown>;
const obj = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});

async function lookupOne(query: string, init: RequestInit): Promise<{ row: Pegawai; expired: boolean }> {
  const row: Pegawai = {
    query, idPegawai: "", nama: "", nip: query, pangkat: "", golongan: "", esl1: "", esl2: "", esl3: "", esl4: "",
    kodeOrganisasi: "", kodeIndukOrganisasi: "", kodeSatker: "", note: "",
  };
  const fail = (note: string, expired = false) => ({ row: { ...row, note }, expired });

  const search = new URL(`${HRIS}/GetAllPegawai`);
  search.search = new URLSearchParams({ page: "1", pageSize: "1", select: "idPegawai,nip18", Filters: `nama|nip18@=*${query}` }).toString();
  const found = await getJson(search.toString(), init);
  if (found.status === 401) return fail("Token Kedaluwarsa", true);
  if (found.status === "network") return fail(`Error Koneksi: ${found.reason}`);
  if (found.status !== 200) return fail(`Err Search: ${found.status}`);

  const first = obj((obj(found.body).data as unknown[] | undefined)?.[0]);
  if (!Object.keys(first).length) return fail("Tidak Ditemukan");
  row.idPegawai = str(first.idPegawai);
  row.nip = str(first.nip18) || "NIP Tdk Ada";
  if (!row.idPegawai) return fail("ID Tdk Ada");

  const profil = await getJson(`${HRIS}/GetBasicProfilById/${encodeURIComponent(row.idPegawai)}`, init);
  if (profil.status === 401) return fail("Token Kedaluwarsa", true);
  if (profil.status === "network") return fail(`Error Koneksi: ${profil.reason}`);
  if (profil.status !== 200) return fail(`Err Profil: ${profil.status}`);

  const body = obj(profil.body);
  const data = obj(body.data);
  const pangkat = obj(data.pangkat);
  const jabatan = obj((data.jabatan as unknown[] | undefined)?.[0]);
  Object.assign(row, {
    nama: str(data.nama),
    pangkat: [str(pangkat.namaPangkat), str(pangkat.kodeGolongan)].filter(Boolean).join(" - "),
    golongan: str(body.golongan),
  });
  if (!Object.keys(jabatan).length) return fail("Jabatan Tdk Ada");
  Object.assign(row, {
    esl1: str(jabatan.esl1),
    esl2: str(jabatan.esl2),
    esl3: str(jabatan.esl3),
    esl4: str(jabatan.esl4),
    kodeOrganisasi: str(jabatan.kodeOrganisasi),
    kodeIndukOrganisasi: str(jabatan.kodeIndukOrganisasi),
    kodeSatker: str(data.kdSatker),
  });
  return { row, expired: false };
}

/** Looks up a batch of NIPs (at most LOOKUP_BATCH) in parallel. */
export async function lookupPegawai(nips: string[], token: string): Promise<LookupResult> {
  if (!(await isLocal())) return { ok: false, error: "SATU tools only run when Maurice is opened on this computer." };
  const key = process.env.SATU_GATEWAY_KEY;
  if (!key) return { ok: false, error: "SATU_GATEWAY_KEY is missing from .env.local." };
  if (!token.trim()) return { ok: false, error: "Paste a Bearer token first." };
  if (!Array.isArray(nips) || nips.length > LOOKUP_BATCH) return { ok: false, error: "Too many NIPs in one batch." };

  const init: RequestInit = { headers: { ...BROWSER_HEADERS, Authorization: authorization(token), "x-Gateway-APIKey": key } };
  const results = await Promise.all(nips.map((nip) => lookupOne(String(nip).trim(), init)));
  return { ok: true, rows: results.map((r) => r.row), expired: results.some((r) => r.expired) };
}

type GroupInput = { kind: keyof typeof GROUP_URL; token: string; roleId: string; unitId: string; name: string; ids: string[] };

/** Creates a Nadine group: people by ID Pegawai ("personal") or offices by IDORG ("kantor"). */
export async function createGroup({ kind, token, roleId, unitId, name, ids }: GroupInput): Promise<GroupResult> {
  if (!(await isLocal())) return { ok: false, error: "SATU tools only run when Maurice is opened on this computer." };
  const url = GROUP_URL[kind];
  if (!url) return { ok: false, error: "Unknown group type." };
  if (!token.trim()) return { ok: false, error: "Paste a Bearer token first." };
  if (!/^\d+$/.test(roleId) || !/^\d+$/.test(unitId)) return { ok: false, error: "Role ID and Unit ID must be numbers." };
  if (!name.trim()) return { ok: false, error: "Give the group a name." };
  if (!Array.isArray(ids) || !ids.length) return { ok: false, error: "No IDs to send." };
  if (kind === "personal" && !ids.every((id) => /^\d+$/.test(id))) return { ok: false, error: "ID Pegawai must be numbers." };

  const payload = { Nama: name.trim(), [kind === "personal" ? "IdsPegawai" : "KodeOrgs"]: kind === "personal" ? ids.map(Number) : ids };
  try {
    const response = await fetch(url, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
      headers: { ...BROWSER_HEADERS, Authorization: authorization(token), roleId, unitId, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const text = await response.text();
    let pretty = text;
    try {
      pretty = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Not JSON: show it as it came.
    }
    if (response.ok) return { ok: true, response: pretty };
    const error = response.status === 401 ? "Token expired. Paste a fresh one from SATU." : `Server answered ${response.status}.`;
    return { ok: false, error, response: pretty };
  } catch (error) {
    return { ok: false, error: `Couldn’t reach Nadine: ${error instanceof Error ? error.message : String(error)}` };
  }
}
