import { History, Lock, Search, Unlock } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AccessGroup, AccessSession, ActivityAction, ActivityItem } from '../types/datalogger';

interface ActivityFeedViewProps {
  activities: ActivityItem[];
  session: AccessSession | null;
  isLiveSynced: boolean;
  onOpenUnlock: () => void;
  onLockSession: () => void;
}

const ACTION_LABELS: Record<ActivityAction, string> = {
  SESSION_UNLOCKED: 'Oturum Açıldı',
  READER1_UPDATED: '1. Okuyucu Güncellendi',
  READER2_UPDATED: '2. Okuyucu Güncellendi',
  PLATE_ADDED: 'Yeni Plaka Eklendi',
  PLATE_REMOVED: 'Kayıt Kaldırıldı',
  NOTE_UPDATED: 'Not Güncellendi',
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ActivityFeedView({
  activities,
  session,
  isLiveSynced,
  onOpenUnlock,
  onLockSession,
}: ActivityFeedViewProps) {
  const [logSearch, setLogSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'ALL' | AccessGroup>('ALL');

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return activities.filter((item) => {
      if (groupFilter !== 'ALL' && item.accessGroup !== groupFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.userName.toLowerCase().includes(q) ||
        item.plate.toLowerCase().includes(q) ||
        item.monthLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [activities, logSearch, groupFilter]);

  return (
    <section aria-label="Firebase İşlem Logları ve Yetki Durumu" className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Firebase İşlem Logları
              </h2>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredLogs.length} / {activities.length} kayıt
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <label htmlFor="log-search" className="sr-only">
                Kullanıcı, plaka veya işlem ara
              </label>
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="log-search"
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Kullanıcı adı, plaka veya işlem ara..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 rounded-lg w-fit">
              {(['ALL', 'ENLOG', 'FASDAT'] as const).map((grp) => (
                <button
                  key={grp}
                  type="button"
                  onClick={() => setGroupFilter(grp)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    groupFilter === grp
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {grp === 'ALL' ? 'Tümü' : grp}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {activities.length === 0
                ? 'Henüz Firebase log kaydı bulunmuyor'
                : 'Aramanızla eşleşen log kaydı bulunamadı'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Yetkili kullanıcılar şifre ile oturum açtığında ve tablo üzerinde değişiklik yaptığında her adım zaman damgasıyla burada saklanır.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <th scope="col" className="py-2.5 px-4 whitespace-nowrap">Tarih / Saat</th>
                  <th scope="col" className="py-2.5 px-4 whitespace-nowrap">Kullanıcı</th>
                  <th scope="col" className="py-2.5 px-4 whitespace-nowrap">Plaka / Ay</th>
                  <th scope="col" className="py-2.5 px-4 whitespace-nowrap">İşlem ve Değişiklik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
                {filteredLogs.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono-tabular text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap align-top">
                      {formatDateTime(item.createdAtIso)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap align-top">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {item.userName}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        Yetki: {item.accessGroup}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap align-top">
                      <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                        {item.plate}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        {item.monthLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 align-top space-y-0.5">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {ACTION_LABELS[item.action]}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {item.summary}
                      </p>
                      <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                        {item.previousValue} &rarr; {item.newValue}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <aside className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 h-fit">
        <div className="flex items-center gap-2">
          {session ? (
            <Unlock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          )}
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Güncelleme Yetkisi ve Senkronizasyon
          </h2>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {isLiveSynced
            ? 'Firebase Firestore canlı veri akışı aktif. Tüm kullanıcılar güncel durumu anlık olarak görüntüler.'
            : 'Firebase Firestore bağlantısı kuruluyor...'}
        </p>

        {session ? (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Aktif Kullanıcı</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {session.userName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Yetki Grubu</span>
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {session.accessGroup}
              </span>
            </div>
            <button
              type="button"
              onClick={onLockSession}
              className="w-full px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Düzenleme Yetkisini Kilitle
            </button>
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tablo şu an salt okunur moddadır. Değişiklik yapmak için yetkili şifre ile kilidi açın.
            </p>
            <button
              type="button"
              onClick={onOpenUnlock}
              className="w-full px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 hover:opacity-90 transition-opacity"
            >
              Düzenlemeyi Aç
            </button>
          </div>
        )}
      </aside>
    </section>
  );
}
