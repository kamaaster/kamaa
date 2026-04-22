import { useTranslation } from 'react-i18next';

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <button
        onClick={() => changeLanguage('en')}
        style={{
          padding: '4px 12px',
          background: i18n.language === 'en' ? '#2d6a4f' : '#e0e0e0',
          color: i18n.language === 'en' ? 'white' : 'black',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        EN
      </button>
      <button
        onClick={() => changeLanguage('sw')}
        style={{
          padding: '4px 12px',
          background: i18n.language === 'sw' ? '#2d6a4f' : '#e0e0e0',
          color: i18n.language === 'sw' ? 'white' : 'black',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        SW
      </button>
    </div>
  );
}

export default LanguageSwitcher;
