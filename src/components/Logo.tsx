import logo from '@/data/logo-path.json';

// Векторизованная неоновая надпись со стены фотозоны (tools/build-logo.mjs)
export default function Logo({ className, title = 'Красолоджи' }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox="18 20 944 704" role="img" aria-label={title} fill="currentColor">
      <path d={logo.d} fillRule="evenodd" />
    </svg>
  );
}
