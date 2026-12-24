import { Injectable } from '@nestjs/common';
import { ProductEntity } from './product.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateProductDto, UpdateProductDto } from './product.dto';
import { StorageService } from 'src/storage/storage.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,

    private readonly storageService: StorageService,
  ) {}

  // Retrieve all products
  async getAllProducts(): Promise<Object> {
    const products = await this.productRepository.find({
      relations: ['agent'],
    });

    return products.map((product) => ({
      ...product,
      imageUrl: this.normalizeImageUrl(product.imageUrl),
    }));
  }

  // Create a product and store its image object key
  async addProduct(
    productData: CreateProductDto,
    imageKey?: string,
  ): Promise<Object> {
    const newProduct = this.productRepository.create({
      ...productData,
      imageUrl: imageKey || productData.imageUrl,
    });

    const savedProduct =
      await this.productRepository.save(newProduct);

    return {
      ...savedProduct,
      imageUrl: this.normalizeImageUrl(savedProduct.imageUrl),
    };
  }

  // Retrieve a product by ID
  async getProductById(id: string): Promise<object> {
    const product = await this.productRepository.findOne({
      where: {
        id: parseInt(id),
      },
      relations: ['agent'],
    });

    if (!product) {
      return {
        message: 'Product not found',
      };
    }

    return {
      ...product,
      imageUrl: this.normalizeImageUrl(product.imageUrl),
    };
  }

  // Retrieve a product image URL by product ID
  async getProductImage(id: string, res): Promise<void> {
    const product = await this.productRepository.findOne({
      where: {
        id: parseInt(id),
      },
    });

    if (!product || !product.imageUrl) {
      res.status(404).json({
        message: 'Image not found',
      });

      return;
    }

    res.json({
      success: true,
      imageUrl: this.normalizeImageUrl(product.imageUrl),
      message: 'Product image URL retrieved successfully',
    });
  }

  // Retrieve a product image URL by filename
  async getProductImagebyName(
    name: string,
    res,
  ): Promise<void> {
    if (!name) {
      res.status(404).json({
        message: 'Image not found',
      });

      return;
    }

    const imageKey =
      !name.includes('/') && !/^https?:\/\//i.test(name)
        ? `products/${name}`
        : name;

    res.json({
      success: true,
      imageUrl: this.normalizeImageUrl(imageKey),
      message: 'Product image URL retrieved successfully',
    });
  }

  // Convert stored object keys or legacy Supabase URLs
  // into browser-accessible image URLs
  private normalizeImageUrl(
    imageUrl?: string,
  ): string | undefined {
    if (!imageUrl) {
      return imageUrl;
    }

    return this.storageService.toProductDisplayUrl(imageUrl);
  }

  // Update an existing product
  async updateProduct(
    id: string,
    productData: UpdateProductDto,
  ): Promise<object> {
    const data = await this.productRepository.findOne({
      where: {
        id: parseInt(id),
      },
      relations: ['agent'],
      select: {
        agent: {
          id: true,
        },
      },
    });

    if (!data) {
      return {
        message: 'Product not found',
      };
    }

    const product = {
      ...data,
      ...productData,
    };

    await this.productRepository.update(id, product);

    return {
      message: 'Product updated successfully!',
      values: productData,
    };
  }

  // Delete a product record
  async deleteProduct(id: string): Promise<object> {
    const result = await this.productRepository.delete(id);

    if (result.affected === 0) {
      return {
        message: 'Product not found',
      };
    }

    return {
      message: 'Product deleted successfully',
    };
  }
}
