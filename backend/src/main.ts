import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';
  app.enableCors({ origin: allowedOrigin });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Video Library API')
    .setVersion('1.0')
    .build();
  SwaggerModule.setup(
    'docs',
    app,
    cleanupOpenApiDoc(SwaggerModule.createDocument(app, swaggerConfig)),
  );

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
