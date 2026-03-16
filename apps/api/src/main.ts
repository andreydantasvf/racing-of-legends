import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { useContainer } from 'class-validator';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { betterAuthPaths } from './modules/auth/auth-swagger.paths';
import { NestExpressApplication } from '@nestjs/platform-express';

process.env.TZ = 'UTC';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false
  });

  app.useLogger(app.get(Logger));

  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3001',
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
  });

  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  app.use(helmet());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  app.setGlobalPrefix('api');
  app.set('trust proxy', 1);

  const config = new DocumentBuilder()
    .setTitle('Racing of Legends API')
    .setDescription(
      'API do Racing of Legends — Plataforma competitiva para League of Legends. Permite que usuários criem campeonatos entre amigos, acompanhando pontuação baseada em KDA de partidas ranked. Integra com a Riot Games API.'
    )
    .setVersion('1.0')
    .addTag('health', 'Saúde da aplicação')
    .addTag('auth', 'Autenticação OAuth via Better Auth')
    .addTag('users', 'Gerenciamento de usuários')
    .addTag('riot-accounts', 'Vinculação de contas Riot Games')
    .addTag('friendships', 'Pedidos de amizade e lista de amigos')
    .addTag('championships', 'Campeonatos entre amigos')
    .addTag('championship-members', 'Membros e convites do campeonato')
    .addCookieAuth(
      'better-auth.session_token',
      {
        type: 'apiKey',
        in: 'cookie',
        name: 'better-auth.session_token',
        description:
          'Cookie de sessão gerado pelo Better Auth após o login OAuth'
      },
      'cookie-auth'
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Injeta as rotas do Better Auth que não passam pelo pipeline NestJS
  document.paths = { ...betterAuthPaths, ...document.paths };

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha'
    }
  });

  await app.listen(process.env.PORT ?? 3000);
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
