import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VideoQuery } from 'video-library-common';
import { VideosService } from './videos.service';
import { Video } from './video.entity';

// Uses a real SQLite database so the ordering and cursor SQL actually runs.
describe('VideosService pagination', () => {
  let module: TestingModule;
  let service: VideosService;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'better-sqlite3',
          database: ':memory:',
          entities: [Video],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([Video]),
      ],
      providers: [VideosService],
    }).compile();
    service = module.get(VideosService);

    // Three videos share a timestamp, so a created_at-only cursor skips some.
    const sameTime = new Date('2025-01-02T00:00:00Z');
    await module.get<Repository<Video>>(getRepositoryToken(Video)).save(
      ['a', 'b', 'c', 'd'].map((id) => ({
        id,
        title: id,
        thumbnail_url: 'https://example.com/t.jpg',
        created_at: id === 'd' ? new Date('2025-01-01T00:00:00Z') : sameTime,
        duration: 0,
        views: 0,
        tags: [],
      })),
    );
  });

  afterEach(() => module.close());

  async function pageThrough(sort: VideoQuery['sort']) {
    const ids: string[] = [];
    let cursor: Pick<VideoQuery, 'after' | 'afterId'> = {};
    // A broken cursor can return the same page forever; cap it so the test fails.
    for (let pages = 0; pages < 10; pages++) {
      const page = await service.findAll({ sort, limit: 2, ...cursor });
      ids.push(...page.map((v) => v.id));
      if (page.length < 2) return ids;
      const last = page[page.length - 1];
      cursor = { after: last.created_at.toISOString(), afterId: last.id };
    }
    return ids;
  }

  it('returns every video once when timestamps tie, newest first', async () => {
    expect(await pageThrough('created_at_desc')).toEqual(['c', 'b', 'a', 'd']);
  });

  it('returns every video once when timestamps tie, oldest first', async () => {
    expect(await pageThrough('created_at_asc')).toEqual(['d', 'a', 'b', 'c']);
  });

  it('pages correctly through videos created in the same instant', async () => {
    vi.useFakeTimers({
      now: new Date('2025-01-03T00:00:00Z'),
      toFake: ['Date'],
    });
    try {
      for (const title of ['x', 'y', 'z']) await service.create({ title });
    } finally {
      vi.useRealTimers();
    }

    const ids = await pageThrough('created_at_desc');
    expect(ids).toHaveLength(7);
    expect(new Set(ids).size).toBe(7);
  });
});
