import { Shield, User, Users } from 'lucide-react';
import type { RegisteredUserSummary } from '../types/datalogger';
import { getUserPermissionLabel } from '../utils/authLogic';

interface RegisteredUsersViewProps {
  users: RegisteredUserSummary[];
  loading: boolean;
}

export function RegisteredUsersView({
  users,
  loading,
}: RegisteredUsersViewProps) {
  return (
    <section
      aria-label="Kayıtlı Kullanıcılar"
      className="bg-slate-200 dark:bg-slate-900 border border-slate-400/80 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-400/80 dark:border-slate-800 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Users
            className="w-4 h-4 text-slate-700 dark:text-slate-400 shrink-0"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Kayıtlı Kullanıcılar
            </h2>
            <p className="text-xs text-slate-700 dark:text-slate-400 mt-0.5">
              Sistemde tanımlı kullanıcı adları ve yetki düzeyleri listelenir.
            </p>
          </div>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-700 dark:text-slate-400">
          Kullanıcı listesi yükleniyor...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-500 dark:border-slate-600 bg-slate-300/80 dark:bg-slate-950/60 text-xs font-semibold text-slate-800 dark:text-slate-400">
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Kullanıcı Adı
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Yetki
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-500 dark:divide-slate-600 text-sm">
              {users.map((user) => {
                const isAdmin = user.role === 'admin';
                return (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-300/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {isAdmin ? (
                          <Shield
                            className="w-3.5 h-3.5 text-sky-800 dark:text-sky-400 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <User
                            className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {user.username}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-4 text-slate-800 dark:text-slate-300">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border ${
                          isAdmin
                            ? 'bg-sky-800/15 border-sky-700/50 text-sky-900 dark:bg-sky-950/60 dark:border-sky-800 dark:text-sky-300'
                            : 'bg-slate-300/70 border-slate-400/80 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {getUserPermissionLabel(user.role)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
