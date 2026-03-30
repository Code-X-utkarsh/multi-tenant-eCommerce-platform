import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AnalyticsService } from './analytics.service';

@Controller('v1/analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview(@Request() req: any) {
    return this.analyticsService.getOverview(req.user.storeId);
  }

  @Get('top-products')
  getTopProducts(@Request() req: any) {
    return this.analyticsService.getTopProducts(req.user.storeId);
  }

  @Get('recent-activity')
  getRecentActivity(@Request() req: any) {
    return this.analyticsService.getRecentActivity(req.user.storeId);
  }

  @Get('debug')
  getDebugMetrics() {
    return this.analyticsService.getDebugMetrics();
  }
}

