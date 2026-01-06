import { api } from '../../store/api'

export const analyticsApiSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardMetrics: builder.query({
      query: () => '/analytics/dashboard',
      keepUnusedDataFor: 60,
    }),
  }),
})

export const { useGetDashboardMetricsQuery } = analyticsApiSlice
