import { useState, type FormEvent } from 'react';

export function WelcomeScreen({ onComplete }: { onComplete: (name: string) => void }) {
  const [name, setName] = useState('');
  const trimmedName = name.trim();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (trimmedName) onComplete(trimmedName);
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#121214] px-6 text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between pb-8 pt-[calc(32px+var(--safe-top))]">
        <div>
          <img src="/icon.svg" alt="" width={40} height={40} className="rounded-[11px]" />
          <p className="mt-5 text-[14px] font-medium text-[#8E8E93]">FinNote</p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-6 pb-8">
          <div>
            <p className="text-[13px] font-medium text-[#8E8E93]">Личный финансовый дневник</p>
            <h1 className="mt-3 text-[32px] font-semibold leading-[1.15] tracking-tight text-white">
              Как к вам обращаться?
            </h1>
            <p className="mt-3 max-w-[280px] text-[15px] leading-[1.5] text-[#8E8E93]">
              Имя появится только на экране запуска. Его можно изменить в любой момент.
            </p>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-[#8E8E93]">Ваше имя</span>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={40}
              placeholder="Например, Алексей"
              className="h-14 w-full rounded-2xl border border-white/[0.08] bg-[#1C1C1E] px-4 text-[17px] text-white outline-none transition-colors focus:border-[#FFDD2D]"
            />
          </label>

          <button
            type="submit"
            disabled={!trimmedName}
            className="press mt-2 w-full rounded-2xl bg-[#FFDD2D] font-semibold text-[#121214] disabled:opacity-40"
            style={{ minHeight: 52, fontSize: 16 }}
          >
            Продолжить
          </button>
        </form>
      </div>
    </main>
  );
}
