import { SUPPORTED_LANGUAGES, useI18n } from '@/i18n';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export function LanguageSwitcher({ compact = false }: LanguageSwitcherProps) {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      className={`lang-switcher ${compact ? 'compact' : ''}`}
      role="group"
      aria-label={t('title.language')}
      title={t('title.language')}
    >
      <span className="lang-globe" aria-hidden="true">
        🌐
      </span>
      {SUPPORTED_LANGUAGES.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`lang-btn ${lang === opt.id ? 'active' : ''}`}
          onClick={() => setLang(opt.id)}
          title={opt.nativeName}
          aria-pressed={lang === opt.id}
        >
          {opt.shortLabel}
        </button>
      ))}
    </div>
  );
}
