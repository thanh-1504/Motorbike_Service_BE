import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppointmentModule } from './routes/appointment/appointment.module';
import { AuthModule } from './routes/auth/auth.module';
import { JwtAuthGuard } from './routes/auth/jwt-auth.guard';
import { BlogPostModule } from './routes/blog-post/blog-post.module';
import { ComboModule } from './routes/combo/combo.module';
import { MaintenanceModule } from './routes/maintenance/maintenance.module';
import { NotificationModule } from './routes/notification/notification.module';
import { RepairOrderModule } from './routes/repair-order/repair-order.module';
import { ReportModule } from './routes/report/report.module';
import { ReviewModule } from './routes/review/review.module';
import { ServiceModule } from './routes/service/service.module';
import { SparePartModule } from './routes/spare-part/spare-part.module';

import { BannerModule } from './routes/banner/banner.module';
import { StaticPageModule } from './routes/static-page/static-page.module';
import { SystemConfigModule } from './routes/system-config/system-config.module';
import { UserModule } from './routes/user/user.module';
import { VehicleModule } from './routes/vehicle/vehicle.module';
import { VoucherModule } from './routes/voucher/voucher.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    SharedModule,
    AppointmentModule,
    AuthModule,
    BlogPostModule,
    BannerModule,
    ComboModule,
    MaintenanceModule,
    NotificationModule,
    RepairOrderModule,
    ReportModule,
    ReviewModule,
    ServiceModule,
    SparePartModule,
    StaticPageModule,
    SystemConfigModule,
    UserModule,
    VehicleModule,
    VoucherModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
