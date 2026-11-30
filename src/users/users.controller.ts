import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { CreateUserWithAddressDto } from './dto/create-user-with-address.dto';

@Controller('api/users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Post('create')
    async createUser(
        @Body() createUserDto: CreateUserDto
    ): Promise<UserResponseDto> {
        return this.usersService.createUser(createUserDto);
    }

    @Post('create-sp')
    async createUserViaSp(
        @Body() createUserDto: CreateUserDto
    ): Promise<UserResponseDto> {
        return this.usersService.createUserViaSp(createUserDto);
    }

    @Post('with-address')
    async createUserWithAddress(
        @Body() dto: CreateUserWithAddressDto
    ): Promise<UserResponseDto> {
        return this.usersService.createUserWithAddress(dto);
    }

    @Get()
    async getUsers(): Promise<UserResponseDto> {
        return this.usersService.getUsers();
    }

    @Get('all')
    async getAllUsersViaSp(): Promise<UserResponseDto> {
        return this.usersService.getUsersViaSp();
    }

    @Get(':id')
    async getUserById(
        @Param('id', ParseIntPipe) id: number
    ): Promise<UserResponseDto> {
        return this.usersService.getUserById(id);
    }

    @Patch(':id')
    async updateUser(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto
    ): Promise<UserResponseDto> {
        return this.usersService.updateUser(id, updateUserDto);
    }

    @Patch('sp/:id')
    async updateUserViaSp(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateUserDto: UpdateUserDto
    ): Promise<UserResponseDto> {
        return this.usersService.updateUserUsingSP(id, updateUserDto);
    }
}
