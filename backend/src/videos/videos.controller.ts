import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBadRequestResponse } from '@nestjs/swagger';
import { ZodResponse } from 'nestjs-zod';
import { VideosService } from './videos.service';
import { Video as VideoEntity } from './video.entity';
import { CreateVideoDto, VideoDto, VideoQueryDto } from './videos.dto';

function toVideo(video: VideoEntity) {
  return { ...video, created_at: video.created_at.toISOString() };
}

@ApiTags('videos')
@Controller('videos')
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get()
  @ApiOperation({ summary: 'Get a page of videos, with optional filters' })
  @ZodResponse({ status: 200, description: 'Videos', type: [VideoDto] })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  async get(@Query() query: VideoQueryDto) {
    const videos = await this.videosService.findAll(query);
    return videos.map(toVideo);
  }

  @Post()
  @ApiOperation({ summary: 'Create a video' })
  @ZodResponse({
    status: 201,
    description: 'The created video',
    type: VideoDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid video data' })
  async create(@Body() createVideoDto: CreateVideoDto) {
    return toVideo(await this.videosService.create(createVideoDto));
  }
}
