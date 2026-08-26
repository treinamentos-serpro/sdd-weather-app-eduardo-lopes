import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useWeather } from '../../src/hooks/useWeather';
import { WeatherServiceError } from '../../src/services/weatherService';
import type { City, WeatherData } from '../../src/types/weather';

vi.mock('../../src/services/weatherService', async () => {
  const actual = await vi.importActual<typeof import('../../src/services/weatherService')>(
    '../../src/services/weatherService',
  );
  return {
    ...actual,
    searchCities: vi.fn(),
    getWeather: vi.fn(),
  };
});

import { getWeather, searchCities } from '../../src/services/weatherService';

const CITY: City = {
  id: 1,
  name: 'Seattle',
  country: 'Estados Unidos',
  admin1: 'Washington',
  latitude: 47.6,
  longitude: -122.33,
};

const WEATHER: WeatherData = {
  city: CITY,
  current: {
    time: '2026-06-16T12:00',
    temperature: 18,
    humidity: 80,
    windSpeed: 10,
    pressure: 1015,
    precipitation: 0,
    weatherCode: 3,
  },
  forecast: [],
};

describe('useWeather', () => {
  it('busca e carrega o clima da primeira cidade (caminho feliz)', async () => {
    vi.mocked(searchCities).mockResolvedValue([CITY]);
    vi.mocked(getWeather).mockResolvedValue(WEATHER);

    const { result } = renderHook(() => useWeather());
    await act(async () => {
      await result.current.search('Seattle');
    });

    expect(result.current.status).toBe('success');
    expect(result.current.data).toEqual(WEATHER);
    expect(result.current.cities).toEqual([CITY]);
  });

  it('vai para status "empty" quando o geocoding não retorna resultados', async () => {
    vi.mocked(searchCities).mockResolvedValue([]);

    const { result } = renderHook(() => useWeather());
    await act(async () => {
      await result.current.search('xyzxyz');
    });

    expect(result.current.status).toBe('empty');
    expect(result.current.data).toBeNull();
  });

  it('vai para status "error" quando o service lança WeatherServiceError', async () => {
    vi.mocked(searchCities).mockRejectedValue(new WeatherServiceError('Falha de rede.'));

    const { result } = renderHook(() => useWeather());
    await act(async () => {
      await result.current.search('Seattle');
    });

    expect(result.current.status).toBe('error');
    expect(result.current.error).toBe('Falha de rede.');
  });

  it('mantém os dados anteriores visíveis quando uma nova busca falha', async () => {
    vi.mocked(searchCities).mockResolvedValue([CITY]);
    vi.mocked(getWeather).mockResolvedValue(WEATHER);

    const { result } = renderHook(() => useWeather());
    await act(async () => {
      await result.current.search('Seattle');
    });
    expect(result.current.data).toEqual(WEATHER);

    vi.mocked(searchCities).mockRejectedValue(new WeatherServiceError('Falha de rede.'));
    await act(async () => {
      await result.current.search('cidade-invalida');
    });

    expect(result.current.status).toBe('error');
    expect(result.current.data).toEqual(WEATHER);
  });

  it('retry refaz a busca da última cidade e pode se recuperar do erro', async () => {
    vi.mocked(searchCities).mockResolvedValue([CITY]);
    vi.mocked(getWeather).mockRejectedValueOnce(new WeatherServiceError('Falha de rede.'));

    const { result } = renderHook(() => useWeather());
    await act(async () => {
      await result.current.search('Seattle');
    });
    expect(result.current.status).toBe('error');

    vi.mocked(getWeather).mockResolvedValueOnce(WEATHER);
    await act(async () => {
      await result.current.retry();
    });

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data).toEqual(WEATHER);
  });
});
