import { api } from '../../store/api'

export const workflowsApiSlice = api.injectEndpoints({
  endpoints: (builder) => ({
    getWorkflows: builder.query({
      query: () => '/workflows',
      providesTags: ['Workflows'],
    }),
    createWorkflow: builder.mutation({
      query: (workflow) => ({
        url: '/workflows',
        method: 'POST',
        body: workflow,
      }),
      invalidatesTags: ['Workflows'],
    }),
    getWorkflow: builder.query({
      query: (id) => `/workflows/${id}`,
    }),
    updateWorkflow: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/workflows/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: ['Workflows'],
    }),
    deleteWorkflow: builder.mutation({
      query: (id) => ({
        url: `/workflows/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Workflows'],
    }),
  }),
})

export const {
  useGetWorkflowsQuery,
  useCreateWorkflowMutation,
  useGetWorkflowQuery,
  useUpdateWorkflowMutation,
  useDeleteWorkflowMutation,
} = workflowsApiSlice
