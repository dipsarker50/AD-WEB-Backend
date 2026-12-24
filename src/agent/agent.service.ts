import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  CreateAgentDto,
  LoginAgentDto,
  PatchAgentDto,
} from './agent.dto';

import { AgentEntity } from './agent.entity';
import { AgentImageEntity } from './agentImage.entity';

import { InjectRepository } from '@nestjs/typeorm';
import {
  Equal,
  LessThan,
  MoreThan,
  Repository,
} from 'typeorm';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';

import { MailService } from 'src/auth/Mailer/mailer.service';
import { CreateProductDto } from 'src/product/product.dto';
import { ProductEntity } from 'src/product/product.entity';
import { PusherService } from 'src/pusher/pusher.service';
import { StorageService } from 'src/storage/storage.service';

@Injectable()
export class AgentService {
  constructor(
    @InjectRepository(AgentEntity)
    private readonly agentRepository: Repository<AgentEntity>,

    @InjectRepository(AgentImageEntity)
    private readonly agentImageRepository: Repository<AgentImageEntity>,

    private readonly jwtService: JwtService,

    private readonly mailService: MailService,

    private readonly pusherService: PusherService,

    private readonly storageService: StorageService,

    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  // ==========================================
  // General
  // ==========================================

  getHello(): string {
    return 'Hello World!';
  }

  // ==========================================
  // Delete Agent
  // ==========================================

  async deleteAgent(id: string): Promise<object> {
    const result = await this.agentRepository.delete(id);

    if (result.affected === 0) {
      return {
        message: 'Agent not found',
      };
    }

    return {
      message: 'Agent deleted successfully',
    };
  }

  // ==========================================
  // Retrieve All Agents
  // ==========================================

  getAllAgents(): Promise<AgentEntity[]> {
    return this.agentRepository.find({
      relations: ['products'],
    });
  }

  // ==========================================
  // Partial Agent Update
  // ==========================================

  async partialUpdateAgent(
    id: number,
    agentData: PatchAgentDto,
  ): Promise<object | null> {
    const agent = await this.agentRepository.findOneBy({
      id,
    });

    if (!agent) {
      return {
        message: 'Agent not found',
      };
    }

    const updateData = {
      ...agent,
      ...agentData,
    };

    await this.agentRepository.save(updateData);

    return this.agentRepository.findOneBy({
      id,
    });
  }

  // ==========================================
  // Update Agent
  // ==========================================

  updateAgent(
    id: string,
    agentData: CreateAgentDto,
  ): object {
    return {
      message: 'Agent updated successfully!',
      values: agentData,
    };
  }

  // ==========================================
  // Update Agent Image
  // Garage S3 Object Storage
  // ==========================================

  async updateProfileImage(
    id: number,
    imageKey: string,
  ): Promise<object> {
    const agent = await this.agentRepository.manager.transaction(
      async (manager) => {
        const agentRepository =
          manager.getRepository(AgentEntity);

        const imageRepository =
          manager.getRepository(AgentImageEntity);

        const existingAgent = await agentRepository.findOne({
          where: { id },
          relations: ['agentImage'],
        });

        if (!existingAgent) {
          throw new NotFoundException('Agent not found');
        }

        if (!existingAgent.agentImage) {
          existingAgent.agentImage = imageRepository.create({
            nidImagePath: imageKey,
          });
        } else {
          existingAgent.agentImage.nidImagePath = imageKey;
        }

        // Save the image reference explicitly
        existingAgent.agentImage = await imageRepository.save(
          existingAgent.agentImage,
        );

        // Save the agent and its image relationship
        return agentRepository.save(existingAgent);
      },
    );

    const imageUrl =
      this.storageService.getAgentDisplayUrl(id);

    return {
      success: true,
      message: 'Profile image updated successfully!',
      imageUrl,
      imagePath: imageUrl,
      agentId: id,
      agentName: agent.fullName,
    };
  }

  // ==========================================
  // Retrieve Agent Image URL
  // ==========================================

  async getImages(id: number): Promise<object> {
    const agent = await this.agentRepository.findOne({
      where: { id },
      relations: ['agentImage'],
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    if (!agent.agentImage?.nidImagePath) {
      throw new NotFoundException('Image not found');
    }

    return {
      success: true,
      imageUrl:
        this.storageService.getAgentDisplayUrl(id),
      message: 'Image URL retrieved successfully',
    };
  }

  // ==========================================
  // Retrieve Actual Agent Image from Garage
  // ==========================================

  async getAgentImageFile(id: number) {
    const agent = await this.agentRepository.findOne({
      where: { id },
      relations: ['agentImage'],
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    if (!agent.agentImage?.nidImagePath) {
      throw new NotFoundException('Image not found');
    }

    return this.storageService.getAgentImage(
      agent.agentImage.nidImagePath,
      id,
    );
  }

  // ==========================================
  // Search Agents
  // ==========================================

  async getAgentsbyQuery(
    field: any,
    data: any,
  ): Promise<object> {
    return this.agentRepository.find({
      where: {
        [field]: data,
      },
    });
  }

  // ==========================================
  // Filter Agents by Age
  // ==========================================

  async getAgentListbyAge(
    age: number,
    filter: 'upper' | 'lower' | 'equal',
  ): Promise<AgentEntity[]> {
    let condition: object = {
      age: Equal(age),
    };

    if (filter === 'upper') {
      condition = {
        age: MoreThan(age),
      };
    } else if (filter === 'lower') {
      condition = {
        age: LessThan(age),
      };
    } else if (filter === 'equal') {
      condition = {
        age: Equal(age),
      };
    }

    return this.agentRepository.find({
      where: condition,
      select: ['id', 'fullName'],
    });
  }

  // ==========================================
  // Retrieve Agent Products
  // ==========================================

  async getAgentProducts(id: number): Promise<object> {
    const data = await this.agentRepository.findOne({
      where: { id },
      relations: ['products'],
    });

    if (!data) {
      return {
        message: 'No Product Listed for this Agent',
      };
    }

    // Convert product object keys to display URLs
    return {
      ...data,

      products: data.products?.map((product) => ({
        ...product,

        imageUrl: product.imageUrl
          ? this.storageService.toProductDisplayUrl(
              product.imageUrl,
            )
          : product.imageUrl,
      })),
    };
  }

  // ==========================================
  // Update Password
  // ==========================================

  async updatePassword(
    id: string,
    agent: PatchAgentDto,
  ): Promise<object> {
    const existingAgent =
      await this.agentRepository.findOneBy({
        id: parseInt(id),
      });

    if (!existingAgent) {
      return {
        message: 'Agent not found',
      };
    }

    if (agent.password == null) {
      return {
        message: 'Password not provided',
      };
    }

    const salt = await bcrypt.genSalt();

    const hashedPassword = await bcrypt.hash(
      agent.password,
      salt,
    );

    await this.agentRepository.update(parseInt(id), {
      password: hashedPassword,
    });

    return {
      message: 'Password updated successfully',
    };
  }

  // ==========================================
  // Agent Login
  // ==========================================

  async loginAgent(
    loginAgentDto: LoginAgentDto,
  ): Promise<object> {
    const agent = await this.agentRepository.findOneBy({
      email: loginAgentDto.email,
    });

    if (!agent) {
      return {
        message: 'Not a verified agent',
        success: false,
      };
    }

    if (!agent.isEmailVerified) {
      return {
        message:
          'Email not verified. Please verify your email before logging in.',
        success: false,
      };
    }

    const result = await bcrypt.compare(
      loginAgentDto.password,
      agent.password,
    );

    if (!result) {
      return {
        message: 'Invalid email or password',
        success: false,
      };
    }

    const payload = {
      email: agent.email,
      sub: agent.id,
      role: 'agent',
    };

    const access_token = this.jwtService.sign(payload);

    await this.pusherService.trigger(
      'agent-login',
      'agent-login-channel',
      {
        message: `Hey ${agent.fullName}, Login successful`,
        timestamp: new Date().toISOString(),
      },
    );

    return {
      message: 'Login successful',
      agentId: agent.id,
      agentName: agent.fullName,
      access_token,
      success: true,
    };
  }

  // ==========================================
  // Agent Registration
  // ==========================================

  async addAgent(
    agentData: CreateAgentDto,
  ): Promise<object> {
    const existing = await this.agentRepository.findOne({
      where: {
        email: agentData.email,
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Email already registered',
      );
    }

    const salt = await bcrypt.genSalt();

    const hashedPassword = await bcrypt.hash(
      agentData.password,
      salt,
    );

    const verificationToken = randomUUID();

    const verificationTokenExpiry = new Date();

    verificationTokenExpiry.setHours(
      verificationTokenExpiry.getHours() + 24,
    );

    const newAgent = this.agentRepository.create({
      ...agentData,
      password: hashedPassword,
      isEmailVerified: false,
      verificationToken,
      verificationTokenExpiry,
    });

    await this.agentRepository.save(newAgent);

    await this.mailService.sendVerificationEmail(
      agentData.email,
      verificationToken,
      agentData.fullName,
    );

    await this.pusherService.trigger(
      'agent-verification',
      'verification-status-checked',
      {
        message:
          `Hey ${agentData.fullName}, Verification email sent`,
        timestamp: new Date().toISOString(),
      },
    );

    return {
      message:
        'Registration successful! Check your email to verify.',
      agentId: agentData.fullName,
    };
  }

  // ==========================================
  // Email Verification
  // ==========================================

  async verifyEmail(token: string): Promise<object> {
    const agent = await this.agentRepository.findOne({
      where: {
        verificationToken: token,
      },
    });

    if (!agent) {
      throw new BadRequestException('Invalid token');
    }

    if (agent.isEmailVerified) {
      return {
        message: 'Email already verified',
      };
    }

    if (
      agent.verificationTokenExpiry != null &&
      new Date() > agent.verificationTokenExpiry
    ) {
      throw new BadRequestException('Token expired');
    }

    agent.isEmailVerified = true;
    agent.verificationToken = null;
    agent.verificationTokenExpiry = null;

    await this.agentRepository.save(agent);

    return {
      message: 'Email verified successfully!',
    };
  }

  // ==========================================
  // Create Agent Product
  // ==========================================

  async createAgentProduct(
    id: string,
    productData: CreateProductDto,
  ): Promise<object> {
    const agentId = parseInt(id);

    const product = {
      ...productData,
      agentId,
    };

    await this.productRepository.save(product);

    return {
      message: 'Product created successfully',
      product,
    };
  }

  // ==========================================
  // Verification Status
  // ==========================================

  async checkVerificationStatus(
    email: string,
  ): Promise<boolean> {
    const data = await this.agentRepository.findOne({
      where: { email },
      select: [
        'id',
        'fullName',
        'isEmailVerified',
      ],
    });

    return data ? data.isEmailVerified : false;
  }

  // ==========================================
  // Forgot Password
  // ==========================================

  async forgotPassword(email: string): Promise<object> {
    const agent = await this.agentRepository.findOneBy({
      email,
    });

    if (agent) {
      const resetPasswordToken = randomUUID();

      const resetPasswordTokenExpiry = new Date();

      resetPasswordTokenExpiry.setHours(
        resetPasswordTokenExpiry.getHours() + 1,
      );

      await this.agentRepository.update(agent.id, {
        resetPasswordToken,
        resetPasswordTokenExpiry,
      });

      await this.mailService.sendPasswordResetEmail(
        email,
        resetPasswordToken,
        agent.fullName,
      );
    }

    return {
      message:
        'If an account exists with that email, a password reset link has been sent.',
    };
  }

  // ==========================================
  // Reset Password
  // ==========================================

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<object> {
    const agent = await this.agentRepository.findOneBy({
      resetPasswordToken: token,
    });

    if (!agent) {
      throw new BadRequestException(
        'Invalid or expired reset token',
      );
    }

    if (
      agent.resetPasswordTokenExpiry != null &&
      new Date() > agent.resetPasswordTokenExpiry
    ) {
      throw new BadRequestException(
        'Reset token expired',
      );
    }

    const salt = await bcrypt.genSalt();

    const hashedPassword = await bcrypt.hash(
      newPassword,
      salt,
    );

    await this.agentRepository.update(agent.id, {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordTokenExpiry: null,
    });

    return {
      message:
        'Password reset successfully. You can now log in with your new password.',
    };
  }
}
