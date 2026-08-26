import { getDayLabel, getShortDate } from '../lib/format';
import { formatTemperature } from '../lib/temperature';
import { getWeatherIcon, getWeatherLabel } from '../lib/weatherCodes';
import type { ForecastDay, Unit } from '../types/weather';

interface ForecastCardProps {
  day: ForecastDay;
  index: number;
  unit: Unit;
}

/** Exibe a temperatura na unidade atual, ou "—" quando o dado está ausente. */
function formatOrDash(value: number | null, unit: Unit): string {
  return value === null ? '—' : formatTemperature(value, unit);
}

/** Card de um dia da previsão. Campos ausentes (`null`) exibem "—", nunca NaN/undefined. */
export default function ForecastCard({ day, index, unit }: ForecastCardProps) {
  const conditionLabel = getWeatherLabel(day.weatherCode);

  return (
    <li className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur-md">
      <p className="font-semibold">{getDayLabel(day.date, index)}</p>
      <p className="text-xs text-white/50">{getShortDate(day.date)}</p>
      <span aria-hidden="true" className="text-3xl">
        {getWeatherIcon(day.weatherCode)}
      </span>
      <span className="sr-only">{conditionLabel}</span>
      <p className="text-sm">
        <span className="sr-only">Máxima</span>
        <span className="font-semibold">{formatOrDash(day.max, unit)}</span>{' '}
        <span className="sr-only">Mínima</span>
        <span className="text-white/50">{formatOrDash(day.min, unit)}</span>
      </p>
      <p className="text-xs text-accent-400">
        <span aria-hidden="true">💧 </span>
        {day.precipitationProbability === null ? '—' : `${day.precipitationProbability}%`}
      </p>
    </li>
  );
}
