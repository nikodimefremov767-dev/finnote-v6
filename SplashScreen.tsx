export function SplashScreen({ name, fading }: { name: string; fading: boolean }) {
  return (
    <div
      className={`splash-layer fixed inset-0 z-[70] bg-[#121214] ${fading ? 'splash-layer-fading' : ''}`}
      role="status"
      aria-label="Загрузка FinNote"
    >
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="flex flex-col items-center">
          <p className="splash-title text-center text-[30px] font-semibold leading-tight tracking-tight text-white">
            Здравствуйте, <span className="text-[#FFDD2D]">{name}</span>
          </p>
          <svg
            className="splash-loader mt-7 h-9 w-9 text-[#FFDD2D]"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="18" cy="18" r="14" stroke="currentColor" strokeOpacity="0.16" strokeWidth="2.5" />
            <path
              d="M18 4a14 14 0 0 1 12.12 7"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path d="m27.8 9.8 2.6 1.2-.2-2.8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
