import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import ClockIcon from './icons/Clock';
import RefreshIcon from './icons/RefreshIcon';

interface CountdownTimerProps {
  expiryTimestamp: number;
  onReset: () => void;
}

const formatTimeUnit = (unit: number): string => {
  return unit < 10 ? `0${unit}` : `${unit}`;
};

export function CountdownTimer({ expiryTimestamp, onReset }: CountdownTimerProps) {
  const { t } = useTranslation();

  const calculateTimeLeft = useCallback(() => {
    const difference = expiryTimestamp - Date.now();
    let timeLeft = {
      hours: '00',
      minutes: '00',
      seconds: '00',
      expired: difference <= 0,
    };

    if (difference > 0) {
      const totalSeconds = Math.floor(difference / 1000);
      const seconds = totalSeconds % 60;
      const totalMinutes = Math.floor(totalSeconds / 60);
      const minutes = totalMinutes % 60;
      const hours = Math.floor(totalMinutes / 60);

      timeLeft = {
        hours: formatTimeUnit(hours),
        minutes: formatTimeUnit(minutes),
        seconds: formatTimeUnit(seconds),
        expired: false,
      };
    }

    return timeLeft;
  }, [expiryTimestamp]);

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [expiryTimestamp, calculateTimeLeft]);

  return (
    <div className="flex items-center justify-between gap-2 text-sm font-semibold text-[#0052b4] my-4 p-3 bg-[#f6faff] rounded-xl border border-[#0070dc]/20">
      <div className="flex items-center gap-2">
        <ClockIcon className="w-5 h-5 text-[#0070dc]" />
        {timeLeft.expired ? (
          <span>{t('Email expired')}</span>
        ) : (
          <span>
            {t('Expires in')}: {timeLeft.hours}:{timeLeft.minutes}:{timeLeft.seconds}
          </span>
        )}
      </div>
      {!timeLeft.expired && (
        <button
          onClick={onReset}
          className="p-1 rounded-lg text-[#0070dc] hover:bg-[#e0efff] hover:text-[#0052b4] focus:outline-none focus:ring-2 focus:ring-[#1694f6]/40 transition-colors"
          title={t('Reset validity')}
        >
          <RefreshIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
