import { useQuery } from '@tanstack/react-query';
import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';
import { fetcher } from '../fetcher';

export type TodaySchedule = {
  id: string;
  medicationId: string;
  frequency: string;
  time: string;
  startDate: string;
  endDate?: string;
  medication: {
    id: string;
    name: string;
    dosage: string;
    unit?: string;
    instructions?: string;
  };
};

export const getTodaySchedulesUrl = () => `/api/schedules/today`;

export const fetchTodaySchedules = async (options?: RequestInit): Promise<TodaySchedule[]> => {
  return fetcher<TodaySchedule[]>(getTodaySchedulesUrl(), {
    ...options,
    method: 'GET',
  });
};

export const getTodaySchedulesQueryKey = () => [`/api/schedules/today`] as const;

export function useTodaySchedules<TData = TodaySchedule[], TError = unknown>(
  options?: { query?: Partial<UseQueryOptions<TodaySchedule[], TError, TData>> }
): UseQueryResult<TData, TError> {
  const { query: queryOptions } = options ?? {};

  return useQuery({
    queryKey: getTodaySchedulesQueryKey(),
    queryFn: ({ signal }) => fetchTodaySchedules({ signal }),
    ...queryOptions,
  });
}
