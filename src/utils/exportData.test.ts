import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBaselineRows } from '../data/seedData';
import { buildExportPayload } from './exportData';

test('buildExportPayload generates valid TXT, CSV, JSON, XLS, and XLSX outputs', () => {
  const sample = buildBaselineRows().slice(0, 3);

  const txt = buildExportPayload(sample, 'txt', 'tum-donem');
  assert.equal(txt.filename, 'fasdat-enlog-datalogger-takip-tum-donem.txt');
  assert.ok(typeof txt.content === 'string' && txt.content.includes('AY\tPLAKA\t1. OKUYUCU'));
  assert.ok(typeof txt.content === 'string' && txt.content.includes('35BHF355\tOKUNDU\tBEKLİYOR'));

  const csv = buildExportPayload(sample, 'csv', '2026-12');
  assert.equal(csv.filename, 'fasdat-enlog-datalogger-takip-2026-12.csv');
  assert.ok(typeof csv.content === 'string' && csv.content.startsWith('\uFEFFAY;PLAKA;'));

  const json = buildExportPayload(sample, 'json', '2026-12');
  assert.equal(json.filename, 'fasdat-enlog-datalogger-takip-2026-12.json');
  const parsed = JSON.parse(json.content as string) as Array<{ plaka: string; okuyucu1: string }>;
  assert.equal(parsed.length, 3);
  assert.equal(parsed[2].plaka, '35BHF355');
  assert.equal(parsed[2].okuyucu1, 'OKUNDU');

  const xls = buildExportPayload(sample, 'xls', '2026-12');
  assert.equal(xls.filename, 'fasdat-enlog-datalogger-takip-2026-12.xls');
  assert.ok(typeof xls.content === 'string' && xls.content.includes('<table>') && xls.content.includes('35BHF355'));

  const xlsx = buildExportPayload(sample, 'xlsx', '2026-12');
  assert.equal(xlsx.filename, 'fasdat-enlog-datalogger-takip-2026-12.xlsx');
  assert.ok(xlsx.content instanceof Uint8Array);
  // PK ZIP magic bytes
  assert.equal(xlsx.content[0], 0x50);
  assert.equal(xlsx.content[1], 0x4b);
  assert.equal(xlsx.content[2], 0x03);
  assert.equal(xlsx.content[3], 0x04);
  const decoded = new TextDecoder().decode(xlsx.content);
  assert.ok(decoded.includes('xl/worksheets/sheet1.xml'));
  assert.ok(decoded.includes('35BHF355'));
});
