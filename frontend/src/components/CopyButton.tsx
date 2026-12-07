import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import CheckIcon from './icons/CheckIcon.tsx';
import CopyIcon from './icons/CopyIcon.tsx';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export function CopyButton({ text, className }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);
  const { t } = useTranslation();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      toast.success(t('Copied to clipboard'));
    } catch (err) {
      console.error('复制文本失败: ', err);
    }
  };

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  return (
    <button
      onClick={handleCopy}
      className={clsx(
        "focus:outline-none focus-visible:outline-none transition-colors",
        className
      )}
      aria-label="Copy to clipboard"
    >
      {isCopied ? (
        <CheckIcon className="h-5 w-5 text-[#0070dc]" />
      ) : (
        <CopyIcon className="h-5 w-5 text-[#7288a2] hover:text-[#0070dc]" />
      )}
    </button>
  );
}
