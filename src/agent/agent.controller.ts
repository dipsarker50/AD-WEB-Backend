import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Put,
  Patch,
  ValidationPipe,
  UsePipes,
  UseInterceptors,
  UploadedFile,
  Res,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
  ForbiddenException,
  StreamableFile,
  Header,
} from '@nestjs/common';

import { AgentService } from './agent.service';

import {
  CreateAgentDto,
  LoginAgentDto,
  PatchAgentDto,
  ForgotPasswordDto,
  ResetPasswordDto,
} from './agent.dto';

import {
  AnyFilesInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';

import { MulterError } from 'multer';
import { AgentEntity } from './agent.entity';
import { AgentGuard } from 'src/auth/agentGuard';
import { CreateProductDto } from 'src/product/product.dto';
import { StorageService } from 'src/storage/storage.service';

@Controller('agent')
export class AgentController {
  constructor(
    private readonly AgentService: AgentService,

    private readonly storageService: StorageService,
  ) {}

  // ==========================================
  // Retrieve All Agents
  // ==========================================

  @Get('allagents')
  getAllAgents(): object {
    return this.AgentService.getAllAgents();
  }

  // ==========================================
  // Agent Registration
  // ==========================================

  @Post('signup')
  @UseInterceptors(AnyFilesInterceptor())
  @UsePipes(new ValidationPipe())
  createAgent(
    @Body() createAgentDto: CreateAgentDto,
  ): object {
    return this.AgentService.addAgent(createAgentDto);
  }

  // ==========================================
  // Agent Login
  // ==========================================

  @Post('login')
  @UseInterceptors(AnyFilesInterceptor())
  @UsePipes(new ValidationPipe())
  async loginAgent(
    @Body() loginAgentDto: LoginAgentDto,
    @Res({ passthrough: true }) res,
  ): Promise<object> {
    const result =
      await this.AgentService.loginAgent(loginAgentDto);

    if (result['success'] && result['access_token']) {
      const isProduction =
        process.env.NODE_ENV === 'production';

      const cookieOptions: any = {
        httpOnly: true,
        maxAge: 20 * 60 * 1000,
        path: '/',
        secure: isProduction,
        sameSite: isProduction ? 'none' : 'lax',
      };

      if (isProduction) {
        cookieOptions.partitioned = true;
      }

      res.cookie(
        'access_token',
        result['access_token'],
        cookieOptions,
      );

      result['token'] = result['access_token'];
    }

    return result;
  }

  // ==========================================
  // Delete Agent
  // ==========================================

  @Delete('deleteagent/:id')
  @UsePipes(new ValidationPipe())
  deleteAgent(
    @Param('id') id: string,
  ): object {
    return this.AgentService.deleteAgent(id);
  }

  // ==========================================
  // Partial Agent Update
  // ==========================================

  @Patch('updateagent')
  @UseGuards(AgentGuard)
  @UsePipes(new ValidationPipe())
  partialUpdateAgent(
    @Query('id', ParseIntPipe) id: number,

    @Body() updateAgentDto: PatchAgentDto,
  ): object | null {
    return this.AgentService.partialUpdateAgent(
      id,
      updateAgentDto,
    );
  }

  // ==========================================
  // Update Agent
  // ==========================================

  @Put('updateagent/:id')
  @UseGuards(AgentGuard)
  @UsePipes(new ValidationPipe())
  updateAgent(
    @Param('id') id: string,

    @Body() updateAgentDto: CreateAgentDto,
  ): object {
    return this.AgentService.updateAgent(
      id,
      updateAgentDto,
    );
  }

  // ==========================================
  // Upload Agent Image
  // Garage S3 Object Storage
  // ==========================================

  @Post('upload/:id')
  @UseGuards(AgentGuard)
  @UseInterceptors(
    FileInterceptor('nidPic', {
      fileFilter: (req, file, cb) => {
        if (
          /\.(jpg|webp|png|jpeg)$/i.test(
            file.originalname,
          )
        ) {
          cb(null, true);
        } else {
          cb(
            new MulterError(
              'LIMIT_UNEXPECTED_FILE',
              'nidPic',
            ),
            false,
          );
        }
      },

      limits: {
        fileSize: 2 * 1024 * 1024,
      },
    }),
  )
  async uploadFile(
    @Param('id', ParseIntPipe) id: number,

    @UploadedFile() file: Express.Multer.File,

    @Req() req,
  ): Promise<object> {
    // Prevent agents from changing another agent's image
    if (Number(req.user.sub) !== id) {
      throw new ForbiddenException('Access denied');
    }

    // Upload the actual file to Garage S3
    const imageKey =
      await this.storageService.uploadAgentImage(
        id,
        file,
      );

    // Save the portable object key in PostgreSQL
    return this.AgentService.updateProfileImage(
      id,
      imageKey,
    );
  }

  // ==========================================
  // Retrieve Agent Image URL
  // Authentication Required
  // ==========================================

  @Get('getimage/:id')
  @UseGuards(AgentGuard)
  @Header('Cache-Control', 'private, no-store')
  async getImages(
    @Param('id', ParseIntPipe) id: number,

    @Req() req,
  ): Promise<object> {
    if (Number(req.user.sub) !== id) {
      throw new ForbiddenException('Access denied');
    }

    return this.AgentService.getImages(id);
  }

  // ==========================================
  // Stream Actual Agent Image from Garage
  // Authentication and Ownership Required
  // ==========================================

  @Get('getimage/:id/file')
  @UseGuards(AgentGuard)
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  async getAgentImageFile(
    @Param('id', ParseIntPipe) id: number,

    @Req() req,
  ): Promise<StreamableFile> {
    if (Number(req.user.sub) !== id) {
      throw new ForbiddenException('Access denied');
    }

    const file =
      await this.AgentService.getAgentImageFile(id);

    return new StreamableFile(file.stream, {
      type: file.contentType,
      length: file.contentLength,
    });
  }

  // ==========================================
  // Search Agents
  // ==========================================

  @Get('getagentby')
  @UsePipes(new ValidationPipe())
  getAgentsbyQuery(
    @Query('field') field: any,

    @Query('data') data: any,
  ): object {
    return this.AgentService.getAgentsbyQuery(
      field,
      data,
    );
  }

  // ==========================================
  // Filter Agents by Age
  // ==========================================

  @Get('getagentsbyage')
  @UsePipes(new ValidationPipe())
  getAgentListbyAge(
    @Query('age', ParseIntPipe) age: number,

    @Query('filter')
    filter: 'upper' | 'lower' | 'equal',
  ): Promise<AgentEntity[]> {
    return this.AgentService.getAgentListbyAge(
      age,
      filter,
    );
  }

  // ==========================================
  // Retrieve Agent Products
  // ==========================================

  @Get('agentproducts/:id')
  getAgentProducts(
    @Param('id', ParseIntPipe) id: number,
  ): object {
    return this.AgentService.getAgentProducts(id);
  }

  // ==========================================
  // Update Password
  // ==========================================

  @Patch('updatepassword/:id')
  @UseGuards(AgentGuard)
  @UseInterceptors(AnyFilesInterceptor())
  @UsePipes(new ValidationPipe())
  updatePassword(
    @Param('id') id: string,

    @Body() agent: PatchAgentDto,

    @Req() req,
  ): object {
    if (Number(req.user.sub) !== Number(id)) {
      throw new ForbiddenException('Access denied');
    }

    return this.AgentService.updatePassword(
      id,
      agent,
    );
  }

  // ==========================================
  // Email Verification
  // ==========================================

  @Get('verify-email')
  verifyEmail(
    @Query('token') token: string,
  ): Promise<object> {
    return this.AgentService.verifyEmail(token);
  }

  // ==========================================
  // Verification Status
  // ==========================================

  @Get('verify-status/:email')
  checkVerificationStatus(
    @Param('email') email: string,
  ): Promise<boolean> {
    return this.AgentService.checkVerificationStatus(
      email,
    );
  }

  // ==========================================
  // Create Agent Product
  // ==========================================

  @Post('createagentproduct/:id')
  @UseGuards(AgentGuard)
  @UseInterceptors(AnyFilesInterceptor())
  @UsePipes(new ValidationPipe())
  createAgentProduct(
    @Param('id') id: string,

    @Body() productData: CreateProductDto,

    @Req() req,
  ): object {
    if (Number(req.user.sub) !== Number(id)) {
      throw new ForbiddenException('Access denied');
    }

    return this.AgentService.createAgentProduct(
      id,
      productData,
    );
  }

  // ==========================================
  // Agent Logout
  // ==========================================

  @Post('logout')
  @UseGuards(AgentGuard)
  logout(
    @Res({ passthrough: true }) res,
  ): object {
    const isProduction =
      process.env.NODE_ENV === 'production';

    const clearOptions: any = {
      httpOnly: true,
      path: '/',
      secure: isProduction,
      sameSite: isProduction ? 'none' : 'lax',
    };

    if (isProduction) {
      clearOptions.partitioned = true;
    }

    res.clearCookie(
      'access_token',
      clearOptions,
    );

    return {
      message: 'Logged out successfully',
    };
  }

  // ==========================================
  // Verify Authentication
  // ==========================================

  @Get('verify-auth')
  @UseGuards(AgentGuard)
  verifyAuth(
    @Req() req,
  ): object {
    return {
      authenticated: true,
      agentId: req.user.sub,
      email: req.user.email,
      role: req.user.role,
    };
  }

  // ==========================================
  // Forgot Password
  // ==========================================

  @Post('forgot-password')
  @UsePipes(new ValidationPipe())
  forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<object> {
    return this.AgentService.forgotPassword(
      forgotPasswordDto.email,
    );
  }

  // ==========================================
  // Reset Password
  // ==========================================

  @Post('reset-password')
  @UsePipes(new ValidationPipe())
  resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<object> {
    return this.AgentService.resetPassword(
      resetPasswordDto.token,
      resetPasswordDto.newPassword,
    );
  }
}
