import { z } from 'zod';

export const VideoSchema = z.object({
  id: z.string().describe('Unique video identifier'),
  title: z.string().describe('Video title'),
  thumbnail_url: z.url().describe('URL to video thumbnail'),
  created_at: z.iso.datetime().describe('ISO datetime when video was created'),
  duration: z.number().int().min(0).describe('Video duration in seconds'),
  views: z.number().int().min(0).describe('Number of video views'),
  tags: z.array(z.string()).describe('Video tags'),
});

export type Video = z.infer<typeof VideoSchema>;

export const VideoQuerySchema = z.object({
  sort: z
    .enum(['created_at_asc', 'created_at_desc'])
    .default('created_at_desc')
    .describe('Sort order by creation date'),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(100)
    .describe('Maximum number of videos to return'),
  after: z
    .string()
    .optional()
    .describe(
      'created_at of the last video on the previous page (returns older videos for DESC sort, newer for ASC sort)',
    ),
  afterId: z
    .string()
    .optional()
    .describe(
      'id of that same video, to page past others with the same created_at',
    ),
  search: z
    .string()
    .optional()
    .describe('Filter videos by title (case-insensitive)'),
  dateFrom: z
    .string()
    .optional()
    .describe('ISO date: only videos created from this date onwards'),
  dateTo: z
    .string()
    .optional()
    .describe('ISO date: only videos created up to this date'),
});

export type VideoQuery = z.infer<typeof VideoQuerySchema>;

export const CreateVideoSchema = z.object({
  title: z.string().min(1).describe('Video title'),
  tags: z.array(z.string()).optional().describe('Video tags'),
});

export type CreateVideo = z.infer<typeof CreateVideoSchema>;
