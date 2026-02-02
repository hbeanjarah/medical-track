import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { AuthenticatedUser } from '../auth/types/auth.types';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('today')
  @ApiOperation({ summary: "Get today's notifications" })
  findToday(@CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.findTodayForUser(user.id);
  }

  @Post(':id/taken')
  @ApiOperation({ summary: 'Mark notification as taken' })
  markAsTaken(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.markAsTaken(id, user.id);
  }

  @Post(':id/skip')
  @ApiOperation({ summary: 'Skip notification' })
  markAsSkipped(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.notificationsService.markAsSkipped(id, user.id);
  }

  @Post('generate')
  @ApiOperation({ summary: 'Manually trigger notification generation' })
  triggerGeneration() {
    return this.notificationsService.triggerGeneration();
  }
}
