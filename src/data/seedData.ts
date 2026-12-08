import type { MonthDefinition, ReadingRow } from '../types/datalogger';

export const DEFAULT_WORKSPACE_ID = 'enlog-2026-2027';

export const WORKSPACE_DEFAULTS = {
  id: DEFAULT_WORKSPACE_ID,
  name: 'FASDAT-ENLOG DataLogger Takip',
  supplier: 'ENLOG',
  period: 'Aralık 2026 – Kasım 2027',
  monthlyTarget: 2,
} as const;

export const MONTHS: MonthDefinition[] = [
  { key: '2026-12', label: 'Aralık 2026', order: 0 },
  { key: '2027-01', label: 'Ocak 2027', order: 1 },
  { key: '2027-02', label: 'Şubat 2027', order: 2 },
  { key: '2027-03', label: 'Mart 2027', order: 3 },
  { key: '2027-04', label: 'Nisan 2027', order: 4 },
  { key: '2027-05', label: 'Mayıs 2027', order: 5 },
  { key: '2027-06', label: 'Haziran 2027', order: 6 },
  { key: '2027-07', label: 'Temmuz 2027', order: 7 },
  { key: '2027-08', label: 'Ağustos 2027', order: 8 },
  { key: '2027-09', label: 'Eylül 2027', order: 9 },
  { key: '2027-10', label: 'Ekim 2027', order: 10 },
  { key: '2027-11', label: 'Kasım 2027', order: 11 },
];

export const BASE_PLATES_DECEMBER_2026: string[] = [
  '34CUS782',
  '35BHF347',
  '35BHF355',
  '35BIU360',
  '35BJM157',
  '35HY254',
  '35HY255',
  '34FUH567',
  '35BKY107',
  '35BLD792',
  '34GHU735',
  '35BKY111',
  '35BKR692',
  '35EN914',
  '35EN941',
  '35BVH361',
  '35CJK024',
  '34DRH269',
  '35CJR341',
  '35CBR607',
  '35AYE303',
  '34GHK293',
  '35CJG912',
  '35AZF200',
  '35AZE205',
  '35DBH445',
];

export const ADDITIONAL_PLATES_2027: string[] = [
  '35BAB828',
  '34FPT548',
  '01ASB081',
  '35CJH035',
];

export const ALL_PLATES_2027: string[] = [
  ...BASE_PLATES_DECEMBER_2026,
  ...ADDITIONAL_PLATES_2027,
];

const DECEMBER_READER1_OKUNDU = new Set<string>([
  '35BHF355',
  '35HY255',
  '35BLD792',
  '35CJK024',
  '35AYE303',
  '35CJG912',
  '35DBH445',
]);

export function buildBaselineRows(): ReadingRow[] {
  const rows: ReadingRow[] = [];

  for (const month of MONTHS) {
    const plates =
      month.key === '2026-12' ? BASE_PLATES_DECEMBER_2026 : ALL_PLATES_2027;

    for (const plate of plates) {
      const reader1 =
        month.key === '2026-12' && DECEMBER_READER1_OKUNDU.has(plate)
          ? 'OKUNDU'
          : 'BEKLİYOR';
      const reader2 = 'BEKLİYOR';
      const result =
        reader1 === 'OKUNDU' ? '1 OKUMA EKSİK' : 'OKUMA BEKLİYOR';

      rows.push({
        id: `${month.key}__${plate}`,
        monthKey: month.key,
        monthLabel: month.label,
        monthOrder: month.order,
        plate,
        reader1,
        reader2,
        result,
        note: '',
        isCustom: false,
        isDeleted: false,
        synced: false,
      });
    }
  }

  return rows;
}
