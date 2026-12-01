#!/usr/bin/env node
/**
 * Enrich Leonida Explorer locations with structured stats parsed from the
 * "Open GTA 6 Map" dataset (fbritoferreira, CC BY 4.0) — the same source the
 * base import uses.
 *
 * What it does:
 * - Robbery entries: parses "Take value: $X - $Y", "Security: Z" and
 *   "Robbery: Type" facts out of the source description into a structured
 *   `stats` array, refreshes the description from the source, and removes the
 *   parsed fragments from the prose so the card shows numbers as tiles and
 *   the story as text (no duplication).
 * - Vehicle-rare entries: refreshes the description from the source when the
 *   source text is non-empty and ours is empty or shorter. (The source
 *   carries NO sell values for vehicles — none are invented here.)
 * - All other categories: fills the description only when ours is empty.
 *
 * Screenshots are NOT touched: the source license expressly does not cover
 * Rockstar/Take-Two material, which includes in-game screenshots (same rule
 * as scripts/import-data.mjs).
 *
 * Usage: node scripts/enrich-stats.mjs [sourceBaseUrl]
 */
import { readFile, writeFile } from 'node:fs/promises';

const BASE = process.argv[2] ?? 'https://fbritoferreira.github.io/gta6';
const FILE = new URL('../public/data/locations.json', import.meta.url);

const upstream = await (await fetch(`${BASE}/data/locations.json`)).json();
const upById = new Map(upstream.map((l) => [l.id, l]));

const data = JSON.parse(await readFile(FILE, 'utf8'));
const locs = data.locations;

const TAKE_RE = /\s*;?\s*Take value:\s*\$([\d,]+)\s*-\s*\$([\d,]+)/;
const TAKE_SINGLE_RE = /\s*;?\s*Take value:\s*\$([\d,]+)(?!\s*-)/;
const SECURITY_RE = /\s*;?\s*Security:\s*([A-Za-z]+)/;
const ROBBERY_TYPE_RE = /\s*;?\s*Robbery:\s*([A-Za-z]+)/;

function parseRobberyStats(desc) {
  const stats = [];
  let m = desc.match(TAKE_RE);
  if (m) stats.push({ label: 'Take value', value: `$${m[1]} – $${m[2]}` });
  else if ((m = desc.match(TAKE_SINGLE_RE))) stats.push({ label: 'Take value', value: `$${m[1]}` });
  if ((m = desc.match(SECURITY_RE))) stats.push({ label: 'Security', value: m[1] });
  if ((m = desc.match(ROBBERY_TYPE_RE))) stats.push({ label: 'Robbery type', value: m[1] });
  return stats;
}

function cleanDescription(desc) {
  let out = desc
    .replace(TAKE_RE, '')
    .replace(TAKE_SINGLE_RE, '')
    .replace(SECURITY_RE, '')
    .replace(ROBBERY_TYPE_RE, '')
    .replace(/\s*;\s*;/g, ';')
    .replace(/\s+/g, ' ')
    .replace(/^[\s;]+/, '')
    .replace(/[\s;]+$/, '')
    .trim();
  if (out && !/[.!?]$/.test(out)) out += '.';
  return out;
}

let matched = 0;
let statsAdded = 0;
let descRefreshed = 0;
let descFilled = 0;

for (const loc of locs) {
  const up = upById.get(loc.id);
  if (!up) continue;
  matched++;
  const upDesc = (up.description ?? '').trim();
  if (loc.category === 'robbery') {
    const source = upDesc || (loc.description ?? '');
    const stats = parseRobberyStats(source);
    if (stats.length) {
      loc.stats = stats;
      statsAdded++;
      const cleaned = cleanDescription(source);
      if (cleaned && cleaned !== loc.description) {
        loc.description = cleaned;
        descRefreshed++;
      }
    } else if (upDesc && upDesc !== loc.description) {
      loc.description = upDesc;
      descRefreshed++;
    }
  } else if (loc.category === 'vehicle-rare') {
    if (upDesc && (!loc.description || upDesc.length > loc.description.length)) {
      loc.description = upDesc;
      descRefreshed++;
    }
  } else if (!loc.description && upDesc) {
    loc.description = upDesc;
    descFilled++;
  }
}

data.enrichedAt = new Date().toISOString();
await writeFile(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');

console.log(`matched by id: ${matched}/${locs.length}`);
console.log(`robbery entries with stats tiles: ${statsAdded}`);
console.log(`descriptions refreshed (robbery/vehicle): ${descRefreshed}`);
console.log(`descriptions filled (other categories): ${descFilled}`);
