import { colors, FontFamily, radius } from '@/constants/theme';

type DateTimeFieldProps = {
  value: Date;
  onChange: (date: Date) => void;
};

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function toLocalInputValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function DateTimeField({ value, onChange }: DateTimeFieldProps) {
  return (
    <input
      type="datetime-local"
      value={toLocalInputValue(value)}
      onChange={(event) => {
        const next = new Date(event.target.value);
        if (!Number.isNaN(next.getTime())) {
          onChange(next);
        }
      }}
      style={{
        backgroundColor: colors.navyCard,
        border: `1px solid ${colors.line}`,
        borderRadius: radius.sm,
        padding: '14px 16px',
        color: colors.mist,
        fontFamily: FontFamily.body,
        fontSize: 15,
        colorScheme: 'dark',
        width: '100%',
        boxSizing: 'border-box',
      }}
    />
  );
}
