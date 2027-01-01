import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Video as VideoEntity } from './video.entity';
import { VideoQuery, CreateVideo } from 'video-library-common';

@Injectable()
export class VideosService {
  constructor(
    @InjectRepository(VideoEntity)
    private videoRepository: Repository<VideoEntity>,
  ) {}

  async findAll(query?: Partial<VideoQuery>): Promise<VideoEntity[]> {
    const queryBuilder = this.videoRepository.createQueryBuilder('video');

    const ascending = query?.sort === 'created_at_asc';
    const direction = ascending ? 'ASC' : 'DESC';
    // id breaks created_at ties, so the cursor below has a stable order.
    queryBuilder
      .orderBy('video.created_at', direction)
      .addOrderBy('video.id', direction);

    if (query?.search) {
      queryBuilder.andWhere('LOWER(video.title) LIKE LOWER(:search)', {
        search: `%${query.search}%`,
      });
    }

    if (query?.dateFrom) {
      const dateFrom = new Date(query.dateFrom);
      queryBuilder.andWhere('video.created_at >= :dateFrom', { dateFrom });
    }

    if (query?.dateTo) {
      const dateTo = new Date(query.dateTo);
      queryBuilder.andWhere('video.created_at <= :dateTo', { dateTo });
    }

    if (query?.after) {
      const op = ascending ? '>' : '<';
      const after = new Date(query.after);
      if (query.afterId) {
        queryBuilder.andWhere(
          `(video.created_at ${op} :after OR (video.created_at = :after AND video.id ${op} :afterId))`,
          { after, afterId: query.afterId },
        );
      } else {
        queryBuilder.andWhere(`video.created_at ${op} :after`, { after });
      }
    }

    if (query?.limit != null) {
      queryBuilder.take(query.limit);
    }

    return queryBuilder.getMany();
  }

  async create(createVideoDto: CreateVideo): Promise<VideoEntity> {
    // Placeholder values for most fields since we haven't implemented uploading an actual video yet
    const video = this.videoRepository.create({
      id: crypto.randomUUID(),
      // Set here rather than by the column's SQLite default, which drops the
      // milliseconds and so breaks timestamp comparisons in the cursor.
      created_at: new Date(),
      title: createVideoDto.title,
      tags: createVideoDto.tags || [],
      thumbnail_url: 'https://picsum.photos/seed/placeholder/300/200',
      duration: 0,
      views: 0,
    });

    return this.videoRepository.save(video);
  }
}
