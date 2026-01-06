import React from 'react'
import { useGetDashboardMetricsQuery } from '../../features/analytics/analyticsApiSlice'

const Dashboard = () => {
  const { data: metrics, isLoading, error } = useGetDashboardMetricsQuery(undefined)

  if (isLoading) return (
    <div className="py-10">
      <main>
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="px-4 py-8 sm:px-0 text-center">
            Loading dashboard metrics...
          </div>
        </div>
      </main>
    </div>
  )

  if (error) return (
    <div className="py-10">
      <main>
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="px-4 py-8 sm:px-0 text-center text-red-600">
            Error loading dashboard. Please try again.
          </div>
        </div>
      </main>
    </div>
  )

  return (
    <div className="py-10">
      <header>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-900">Dashboard</h1>
        </div>
      </header>
      <main>
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="px-4 py-8 sm:px-0">
            <dl className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                <dt className="truncate text-sm font-medium text-gray-500">Total Workflows</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{metrics?.workflows || 0}</dd>
              </div>
              <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                <dt className="truncate text-sm font-medium text-gray-500">Total Executions</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{metrics?.executions || 0}</dd>
              </div>
              <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                <dt className="truncate text-sm font-medium text-gray-500">Success Rate</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{metrics?.successRate || 0}%</dd>
              </div>
              <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:p-6">
                <dt className="truncate text-sm font-medium text-gray-500">Avg Response Time</dt>
                <dd className="mt-1 text-3xl font-semibold tracking-tight text-gray-900">{metrics?.avgResponseTime || 0}ms</dd>
              </div>
            </dl>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
