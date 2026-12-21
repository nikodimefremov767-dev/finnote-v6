import { useState } from 'react';
import { APP_VERSION, type Idea } from '@/types';
import { copyText } from '@/lib/image';
import { PrimaryButton, SecondaryButton, Sheet } from '@/components/ui';
import { IconCheck, IconCopy, IconLightbulb, IconTelegram } from '@/components/Icons';

const TG_LINK = 'https://t.me/+Y2yIrEbRF4A5YjNi';

export function buildIdeaText(text: string): string {
  return `Идея для FinNote (v${APP_VERSION})\n\n${text}`;
}

export function IdeasSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (text: string) => void;
}) {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const trimmed = text.trim();
  const canSend = trimmed.length >= 3;

  const close = () => {
    onClose();
    setSaved(false);
    setCopied(false);
    setText('');
  };

  const send = () => {
    if (!canSend) return;
    onSave(trimmed);
    setSaved(true);
  };

  const share = async () => {
    const payload = buildIdeaText(trimmed);
    const ok = await copyText(payload);
    setCopied(ok);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Sheet open={open} title="Предложить идею для FinNote" onClose={close}>
      <div className="flex flex-col gap-4 pb-2">
        <p className="text-[13px] leading-[1.5] text-sub">
          Нашли баг или хотите улучшение? Опишите его здесь — идея сохранится в
          приложении, а текст можно сразу отправить автору.
        </p>

        {!saved ? (
          <>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              maxLength={2000}
              placeholder="Что улучшить? Например: «добавьте тёмно-синюю тему» или «кнопка плюс иногда дважды сохраняет»"
              className="w-full resize-none rounded-2xl border border-line bg-surface-alt px-4 py-3.5 text-[15px] leading-[1.5] text-ink outline-none focus:border-accent"
            />
            <div className="flex items-center justify-between">
              <span className="num text-[12px] text-dim">{trimmed.length}/2000</span>
            </div>
            <PrimaryButton onClick={send} disabled={!canSend}>
              <span className="inline-flex items-center gap-2">
                <IconCheck width={18} height={18} />
                Отправить идею
              </span>
            </PrimaryButton>
          </>
        ) : (
          <div className="flex flex-col gap-4">
            <div
              className="flex items-center gap-2 rounded-2xl px-4 py-3"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <IconCheck width={18} height={18} />
              <p className="text-[14px] font-medium">Идея сохранена в списке предложений</p>
            </div>

            <SecondaryButton onClick={share}>
              {copied ? (
                <>
                  <IconCheck width={18} height={18} />
                  Текст скопирован
                </>
              ) : (
                <>
                  <IconCopy width={18} height={18} />
                  Скопировать текст идеи
                </>
              )}
            </SecondaryButton>

            <a
              href={TG_LINK}
              target="_blank"
              rel="noreferrer"
              className="press flex items-center justify-center gap-2 rounded-2xl py-3.5 font-semibold"
              style={{ background: 'var(--accent)', color: 'var(--accent-text)', fontSize: 15 }}
            >
              <IconTelegram width={18} height={18} />
              Отправить автору в Telegram
            </a>

            <button
              type="button"
              onClick={close}
              className="press py-2 text-[14px] font-medium text-sub"
            >
              Закрыть
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

export function IdeasIconHint() {
  return <IconLightbulb width={18} height={18} />;
}
