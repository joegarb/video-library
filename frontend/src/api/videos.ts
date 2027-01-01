import { z } from 'zod';
import {
  type CreateVideo,
  type Video,
  type VideoQuery,
  VideoSchema,
} from 'video-library-common';

const VideosApiSchema = z.array(VideoSchema);

function videosUrl() {
  return new URL(
    '/videos',
    import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000',
  );
}

export async function fetchVideos(
  params: Partial<VideoQuery> = {},
): Promise<Video[]> {
  const url = videosUrl();
  if (params.sort) url.searchParams.set('sort', params.sort);
  if (params.limit != null) url.searchParams.set('limit', String(params.limit));
  if (params.after) url.searchParams.set('after', params.after);
  if (params.afterId) url.searchParams.set('afterId', params.afterId);
  if (params.search) url.searchParams.set('search', params.search);
  if (params.dateFrom) url.searchParams.set('dateFrom', params.dateFrom);
  if (params.dateTo) url.searchParams.set('dateTo', params.dateTo);

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Failed to load videos (${response.status})`);
  }
  const data = (await response.json()) as unknown;

  return VideosApiSchema.parse(data);
}

export async function createVideo(data: CreateVideo): Promise<Video> {
  const response = await fetch(videosUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Failed to create video: ${response.statusText}`);
  }

  return VideoSchema.parse(await response.json());
}
