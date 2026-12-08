import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const GIT_COMMANDS = `git init
git add .
git commit -m "ENLOG Datalogger Takip web uygulaması"
git branch -M main
git remote add origin https://github.com/<KULLANICI_ADINIZ>/<REPO_ADINIZ>.git
git push -u origin main`;

export function GitHubDeployGuide() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(GIT_COMMANDS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  return (
    <section aria-label="GitHub Pages Yayınlama Rehberi" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          GitHub Pages Üzerinde Canlı Yayınlama
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Bu proje GitHub Pages ile doğrudan uyumludur. Otomatik derleme ve yayınlama iş akışı (.github/workflows/deploy.yml) ve göreceli yol yapılandırması hazırdır.
        </p>
      </div>

      <ol className="space-y-4 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
        <li className="space-y-2">
          <span className="font-medium text-slate-900 dark:text-slate-100">
            Projeyi GitHub deponuza gönderin:
          </span>
          <div className="relative mt-2">
            <pre className="p-4 rounded-lg bg-slate-950 text-slate-100 text-xs font-mono-tabular overflow-x-auto border border-slate-800">
              {GIT_COMMANDS}
            </pre>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Git komutlarını kopyala"
              className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Kopyalandı</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kopyala</span>
                </>
              )}
            </button>
          </div>
        </li>

        <li>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            GitHub Repository Ayarları:
          </span>{' '}
          Deponuzda <strong>Settings &rarr; Pages &rarr; Build and deployment</strong> bölümünden kaynağı <strong>GitHub Actions</strong> olarak seçin. Her <code>main</code> push işleminde site otomatik yayınlanır.
        </li>

        <li>
          <span className="font-medium text-slate-900 dark:text-slate-100">
            Gerçek Zamanlı Firebase Veri ve Log Kaydı:
          </span>{' '}
          Yayınlanan sayfa açıldığında tüm okuma tablosu ve <code>logs</code> koleksiyonu Firebase Firestore üzerinden anlık olarak yüklenir; yalnızca yetkili şifreyi giren kullanıcılar değişiklik yapabilir.
        </li>
      </ol>
    </section>
  );
}
