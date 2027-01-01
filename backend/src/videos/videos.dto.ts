import { createZodDto } from 'nestjs-zod';
import {
  CreateVideoSchema,
  VideoQuerySchema,
  VideoSchema,
} from 'video-library-common';

export class VideoDto extends createZodDto(VideoSchema) {}
export class VideoQueryDto extends createZodDto(VideoQuerySchema) {}
export class CreateVideoDto extends createZodDto(CreateVideoSchema) {}
