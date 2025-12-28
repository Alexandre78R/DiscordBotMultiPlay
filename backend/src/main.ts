import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // pour que le bot puisse faire des requêtes HTTP
  const PORT = 3001;
  await app.listen(PORT, '0.0.0.0');
  console.log(`Backend NestJS running on http://0.0.0.0:${PORT}`);
  console.log("app.env:", process.env.NODE_ENV);

}
bootstrap();