import { Module } from '@nestjs/common';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentEntity } from './agent.entity';
import { ProductEntity } from 'src/product/product.entity';
import { AgentImageEntity } from './agentImage.entity';
import { JwtModule } from '@nestjs/jwt';
import { MailerModule } from 'src/auth/Mailer/mailer.module';
import { PusherModule } from 'src/pusher/pusher.module';
import { StorageModule } from 'src/storage/storage.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AgentGuard } from 'src/auth/agentGuard';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AgentEntity,
      ProductEntity,
      AgentImageEntity,
    ]),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],

      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),

        signOptions: {
          expiresIn: '120m',
        },
      }),
    }),

    MailerModule,
    PusherModule,
    StorageModule,
  ],

  controllers: [AgentController],

  providers: [
    AgentService,
    AgentGuard,
  ],
})
export class AgentModule {}
