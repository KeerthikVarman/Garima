import { Module } from '@nestjs/common';
import { DbService } from './database/db.service';
import { GarimaController } from './modules/garima.controller';
import { WorkflowService } from './modules/workflow.service';

@Module({
  controllers: [GarimaController],
  providers: [DbService, WorkflowService],
})
export class AppModule {}
