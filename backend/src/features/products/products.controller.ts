import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CREATE_LIMIT } from '@/common/throttling/rate-limits.js';
import { CurrentUser } from '@/features/auth/decorators/current-user.decorator.js';
import type { CurrentUserPayload } from '@/features/auth/decorators/current-user.decorator.js';
import { Authenticated } from '@/features/auth/decorators/authenticated.decorator.js';
import { CreateProductDto } from '@/features/products/dto/create-product.dto.js';
import { ListProductsQueryDto } from '@/features/products/dto/list-products-query.dto.js';
import { UpdateProductDto } from '@/features/products/dto/update-product.dto.js';
import { ProductsService } from '@/features/products/products.service.js';

@Authenticated()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @Throttle(CREATE_LIMIT)
  create(@CurrentUser() user: CurrentUserPayload, @Body() dto: CreateProductDto) {
    return this.productsService.create(user.id, dto);
  }

  @Get()
  findPage(@CurrentUser() user: CurrentUserPayload, @Query() query: ListProductsQueryDto) {
    return this.productsService.findPage(user.id, query);
  }

  @Get('overview')
  overview(@CurrentUser() user: CurrentUserPayload) {
    return this.productsService.getOverview(user.id);
  }

  @Get('options')
  options(@CurrentUser() user: CurrentUserPayload) {
    return this.productsService.findOptions(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.findOne(user.id, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: CurrentUserPayload, @Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(user.id, id);
  }
}
