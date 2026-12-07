import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AIArkMailLogo } from './icons/AIArkMailLogo';

interface SiteUnlockProps {
  onUnlock: (password: string) => Promise<void>;
  isUnlocking: boolean;
  error: string | null;
}

export function SiteUnlock({ onUnlock, isUnlocking, error }: SiteUnlockProps) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      return;
    }
    await onUnlock(password);
  };

  return (
    <div className="public-app min-h-screen flex items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-[#132b4c]/15 bg-white p-7 text-[#132b4c] shadow-xl"
      >
        <div className="mb-4 flex items-center gap-3">
          <AIArkMailLogo idPrefix="unlockArk" size={40} />
          <h1 className="text-xl font-bold text-[#0c1d36]">{t('Site locked')}</h1>
        </div>
        <p className="text-sm text-[#526780] mb-5">
          {t('Enter site password to continue')}
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t('Password')}
          className="w-full rounded-xl bg-[#f6faff] border border-[#132b4c]/15 px-3.5 py-2.5 mb-4 text-[#132b4c] outline-none focus:border-[#1694f6] focus:ring-2 focus:ring-[#1694f6]/20"
        />

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <button
          type="submit"
          disabled={isUnlocking || !password.trim()}
          className="aiark-primary-btn w-full rounded-xl py-2.5 font-bold"
        >
          {isUnlocking ? t('Unlocking...') : t('Unlock')}
        </button>
      </form>
    </div>
  );
}
