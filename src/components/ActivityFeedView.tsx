import { useMemo, useState } from 'react';
import type { AccessSession, ActivityAction, ActivityItem } from '../types/datalogger';
import { canViewActivityLogs, INITIAL_USERS } from '../utils/authLogic';
import { AppIcon } from './AppIcon';

interface ActivityFeedViewProps {
  activities: ActivityItem[];
  session: AccessSession | null;
}

const ACTION_LABELS: Record<ActivityAction, string> = {
  SESSION_UNLOCKED: 'Oturum Açıldı',
  PASSWORD_CHANGED: 'Şifre Değiştirildi',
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
}: ActivityFeedViewProps) {
  const [logSearch, setLogSearch] = useState('');
  const [userFilter, setUserFilter] = useState<string>('ALL');

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return activities.filter((item) => {
      if (userFilter !== 'ALL' && item.userId !== userFilter) {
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
  }, [activities, logSearch, userFilter]);

  if (!canViewActivityLogs(session)) {
    return (
      <section className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl p-10 text-center">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Bu alanı yalnızca yetkili yönetici görüntüleyebilir.
        </p>
      </section>
    );
  }

  return (
    <section aria-label="İşlem Logları" className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex text-slate-700 dark:text-slate-400 text-base">
              <AppIcon name="history" />
            </span>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              İşlem Logları
            </h2>
          </div>
          <span className="text-xs text-slate-700 dark:text-slate-400 tabular-nums">
            {filteredLogs.length} / {activities.length} kayıt
          </span>
        </div>

        <div className="flex flex-col md:flex-row gap-2.5 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="log-search" className="sr-only">
              Kullanıcı, plaka veya işlem ara
            </label>
            <span className="inline-flex text-slate-600 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-sm">
              <AppIcon name="search" />
            </span>
            <input
              id="log-search"
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Kullanıcı adı, plaka veya işlem ara..."
              className="w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-400/80 dark:border-slate-700 bg-slate-300/60 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-700"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-300/80 dark:bg-slate-950 border border-slate-400/60 dark:border-slate-800 rounded-lg max-w-full w-full md:w-fit">
            <button
              type="button"
              onClick={() => setUserFilter('ALL')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                userFilter === 'ALL'
                  ? 'bg-slate-700 text-slate-100 dark:bg-slate-800 dark:text-slate-100 shadow-xs'
                  : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Tümü
            </button>
            {INITIAL_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUserFilter(u.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  userFilter === u.id
                    ? 'bg-slate-700 text-slate-100 dark:bg-slate-800 dark:text-slate-100 shadow-xs'
                    : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {u.username}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {activities.length === 0
              ? 'Henüz işlem log kaydı bulunmuyor'
              : 'Aramanızla eşleşen log kaydı bulunamadı'}
          </p>
          <p className="text-xs text-slate-700 dark:text-slate-400 max-w-sm mx-auto">
            Kullanıcılar giriş yaptığında, şifre değiştirdiğinde ve tablo üzerinde güncelleme yaptığında her işlem burada zaman damgasıyla saklanır.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-500 dark:border-slate-600 bg-slate-300/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-800 dark:text-slate-400">
                <th scope="col" className="py-2 px-4 whitespace-nowrap">Tarih / Saat</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">Kullanıcı</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">Plaka / Ay</th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">İşlem ve Değişiklik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500 dark:divide-slate-600 text-xs sm:text-sm">
              {filteredLogs.map((item) => (
                <tr key={item.id} className="hover:bg-slate-300/50 dark:hover:bg-slate-800/30">
                  <td className="py-2 px-4 font-mono-tabular text-xs text-slate-700 dark:text-slate-400 whitespace-nowrap align-top">
                    {formatDateTime(item.createdAtIso)}
                  </td>
                  <td className="py-2 px-4 whitespace-nowrap align-top">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {item.userName}
                    </span>
                  </td>
                  <td className="py-2 px-4 whitespace-nowrap align-top">
                    <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {item.plate}
                    </span>
                    <span className="block text-xs text-slate-700 dark:text-slate-400">
                      {item.monthLabel}
                    </span>
                  </td>
                  <td className="py-2 px-4 align-top space-y-0.5">
                    <p className="font-medium text-slate-900 dark:text-slate-200">
                      {ACTION_LABELS[item.action] ?? item.action}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-400">
                      {item.summary}
                    </p>
                    <p className="text-xs font-mono-tabular text-slate-700 dark:text-slate-400">
                      {item.previousValue} &rarr; {item.newValue}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
