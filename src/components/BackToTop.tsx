import { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 300);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
      className="fixed bottom-8 right-6 z-30 w-11 h-11 rounded-full border shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
      style={{
        backgroundColor: 'var(--button-bg)',
        borderColor: 'var(--btn-backtotop-border-color)',
        color: 'var(--btn-backtotop-color)'
      }}
    >
      <ChevronUp className="w-5 h-5" />
    </button>
  );
}
