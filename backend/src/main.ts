import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // pour que le bot puisse faire des requêtes HTTP
  await app.listen(3001); // port du backend
  console.log('Backend NestJS running on http://localhost:3001');
}
bootstrap();