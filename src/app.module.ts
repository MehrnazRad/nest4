import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { TypeOrmModule } from '@nestjs/typeorm'
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { CustomConfigsModule } from './Modules/Config/config.module';
import { TypeOrmDbConfig } from './Modules/Config/typeorm.config';
import { LoggerMiddleware } from './app.middleware';
import { ViewModule } from './view/view.module';
import { PostModule } from './post/post.module';
import {CustomerModule} from './customer/customer.module'
import { ReportModule } from './report/report.module';
// import { MainController } from './main/main.controller';
import { ViewController } from './view/view.controller';
import { DraftItemsEntity } from './Modules/Entity/MySql/draft-items.entity';
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useClass: TypeOrmDbConfig,
      inject: [CustomConfigsModule],
    }),
    CustomConfigsModule,
    UserModule,
    ProductModule,
    ViewModule,
    PostModule,
    CustomerModule,
    ReportModule,
  ],
  controllers: [AppController],
  providers: [],
})

export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
