import type {
  GetReportsOverviewInput,
  ReportsOverview,
  ReportPeriod,
  ReportSummary,
} from "@/features/reports/report.types";

import { baseApi } from "./baseApi";

//************************************************************** */

type ApiSuccessResponse<T> = {
  success: true;

  data: T;
};

//************************************************************** */

export type ExecutiveReport = {
  period: ReportPeriod;
  summary: ReportSummary;
  locations: { location: { id: string; name: string; code: string; status: string }; summary: ReportSummary }[];
};

export const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getExecutiveReport: builder.query<ExecutiveReport, GetReportsOverviewInput>({
      query: ({ organizationId, start, end, mode }) => ({
        url: `/organizations/${organizationId}/reports/executive`,
        method: "GET",
        params: { start, end, mode },
      }),
      transformResponse: (response: ApiSuccessResponse<ExecutiveReport>) => response.data,
      providesTags: [{ type: "Report", id: "OVERVIEW" }],
    }),
    getReportsOverview: builder.query<ReportsOverview, GetReportsOverviewInput>(
      {
        query: ({ organizationId, start, end, mode }) => ({
          url: `/organizations/${organizationId}/reports/overview`,

          method: "GET",

          params: {
            start,

            end,

            mode,
          },
        }),

        transformResponse: (response: ApiSuccessResponse<ReportsOverview>) =>
          response.data,

        providesTags: [
          {
            type: "Report",

            id: "OVERVIEW",
          },
        ],
      },
    ),
  }),

  overrideExisting: false,
});

//************************************************************** */

export const { useGetReportsOverviewQuery, useGetExecutiveReportQuery } = reportsApi;

//************************************************************** */
