import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as bodyParser from 'body-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // pour que le bot puisse faire des requêtes HTTP
  app.use(bodyParser.json());
  const PORT = 3001;
  const config = new DocumentBuilder()
    .setTitle('DiscordBot API')
    .setDescription('API backend pour le DiscordBotMultiPlay')
    .setVersion('1.0')
    .build();


  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document); 
  await app.listen(PORT, '0.0.0.0');
  console.log(`Backend NestJS running on http://0.0.0.0:${PORT}`);
  console.log("app.env:", process.env.NODE_ENV);
}
bootstrap();