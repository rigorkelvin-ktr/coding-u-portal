/** The Coding U mark: a graduation cap over a shield. Keep app/icon.svg in step with it. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 72" aria-hidden="true">
      <path d="M12 21v26c0 12 9 19 20 24 11-5 20-12 20-24V21L32 29Z" fill="#243c92" stroke="#fff" strokeWidth="1.5" />
      <path d="M32 2 62 13 32 24 2 13Z" fill="#243c92" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M57 15v13" stroke="#c73e33" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="57" cy="30" r="3" fill="#c73e33" />
      <path d="M29.5 39.5a6 6 0 1 0 0 9M35 37v7.5a5 5 0 0 0 10 0V37" fill="none" stroke="#fff" strokeWidth="4" />
      <path d="m21 56 11 5 11-5" fill="none" stroke="#f89048" strokeWidth="3" />
    </svg>
  );
}

export default function Logo() {
  return (
    <>
      <LogoMark className="mark" />
      <span className="word">Coding <b>U</b></span>
    </>
  );
}
