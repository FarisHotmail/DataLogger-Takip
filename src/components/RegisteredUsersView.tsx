import type { RegisteredUserSummary } from '../types/datalogger';
import { getUserPermissionLabel } from '../utils/authLogic';
import { AppIcon } from './AppIcon';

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
      className="bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[2px] overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex text-[var(--ink-secondary)] text-base shrink-0">
            <AppIcon name="users" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[var(--ink-primary)]">
              Kayıtlı Kullanıcılar
            </h2>
            <p className="text-xs text-[var(--ink-muted)] mt-0.5">
              Sistemde tanımlı kullanıcı adları ve yetki düzeyleri listelenir.
            </p>
          </div>
        </div>
      </div>

      {loading && users.length === 0 ? (
        <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
          Kullanıcı listesi yükleniyor...
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-row)] bg-[var(--surface-subtle)] text-xs font-semibold text-[var(--ink-secondary)]">
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Kullanıcı Adı
                </th>
                <th scope="col" className="py-2 px-4 whitespace-nowrap">
                  Yetki
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-row)] text-sm">
              {users.map((user) => {
                const isAdmin = user.role === 'admin';
                return (
                  <tr
                    key={user.id}
                    className="hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <td className="py-2 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {isAdmin ? (
                          <span className="inline-flex text-[var(--accent)] shrink-0">
                            <AppIcon name="shield" />
                          </span>
                        ) : (
                          <span className="inline-flex text-[var(--ink-muted)] shrink-0">
                            <AppIcon name="user" />
                          </span>
                        )}
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {user.username}
                        </span>
                      </div>
                    </td>
                    <td className="py-2 px-4 text-[var(--ink-secondary)]">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-[2px] border ${
                          isAdmin
                            ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--ink-primary)]'
                            : 'bg-[var(--surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-secondary)]'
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
