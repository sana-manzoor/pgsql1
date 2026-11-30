import { BadRequestException, ConflictException, HttpException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entity/user.entity';
import type { IUserRepository } from './interface/user.interface';
import { DataSource } from 'typeorm';
import type { IAddressRepository } from '../addresses/interface/address.interface';
import { CreateUserWithAddressDto } from './dto/create-user-with-address.dto';
import { TENANT_DATA_SOURCE } from '../tenancy/tenancy.constants';

const UNIQUE_VIOLATION = '23505'; // Postgres duplicate key (Mongo's 11000)

@Injectable()
export class UsersService {
    constructor(
        @Inject('IUserRepository') private readonly userRepository: IUserRepository,
        @Inject('IAddressRepository') private readonly addressRepository: IAddressRepository,
        @Inject(TENANT_DATA_SOURCE) private readonly dataSource: DataSource,  //datasource represents the connection to the current tenant's database
    ) { }

    async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
        try {
            const existingUser = await this.userRepository.findByEmail(createUserDto.email);
            if (existingUser) {
                throw new ConflictException("This email already exists");
            }

            const user = await this.userRepository.create(createUserDto);
            return {
                success: true,
                message: "user created successfully",
                data: user
            };
        } catch (error) {
            if (error?.code === UNIQUE_VIOLATION) {
                throw new ConflictException("This email already exists");
            }
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to create user");
        }
    }

    // same as createUser, but the insert happens inside the create_user stored procedure
    async createUserViaSp(createUserDto: CreateUserDto): Promise<UserResponseDto> {
        try {
            const user = await this.userRepository.createViaSp(createUserDto.name, createUserDto.email);
            if (!user) {
                throw new InternalServerErrorException("failed to create user");
            }
            return {
                success: true,
                message: "user created successfully via stored procedure",
                data: user
            };
        } catch (error) {
            // the SP raises unique_violation (23505) for a duplicate email
            if (error?.code === UNIQUE_VIOLATION) {
                throw new ConflictException("This email already exists");
            }
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to create user");
        }
    }

    //creates the user and their address in one transaction - if either insert fails, both are rolled back
    async createUserWithAddress(dto: CreateUserWithAddressDto): Promise<UserResponseDto> {
        try {
            const user = await this.dataSource.transaction(async (manager) => {
                const existingUser = await this.userRepository.findByEmail(dto.email, manager);
                if (existingUser) {
                    throw new ConflictException("This email already exists");
                }

                // 1st write: the user
                const newUser = await this.userRepository.create({ name: dto.name, email: dto.email }, manager);

                // 2nd write: the address pointing to the new user (foreign key)
                const address = await this.addressRepository.create({ ...dto.address, userId: newUser.id }, manager);

                return { ...newUser, address };
            });

            return {
                success: true,
                message: "user and address created successfully",
                data: user
            };
        } catch (error) {
            if (error?.code === UNIQUE_VIOLATION) {
                throw new ConflictException("This email already exists");
            }
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to create user with address");
        }
    }

    async getUsers(): Promise<UserResponseDto> {
        try {
            const users = await this.userRepository.findAll();
            return {
                success: true,
                message: "all users fetched successfully",
                data: users
            };
        } catch (error) {
            throw new InternalServerErrorException("failed to fetch users");
        }
    }

     async getUsersViaSp(): Promise<UserResponseDto> {
        try {
            const users = await this.userRepository.findAllViaSp();
            return {
                success: true,
                message: "all users fetched successfully",
                data: users
            };
        } catch (error) {
            throw new InternalServerErrorException("failed to fetch users");
        }
    }

    async getUserById(id: number): Promise<UserResponseDto> {
        try {
            const user = await this.userRepository.findById(id);
            if (!user) {
                throw new NotFoundException("user with id not found");
            }
            return {
                success: true,
                message: "Fetched user with Id",
                data: user
            };
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to fetch user by id");
        }
    }

    async updateUser(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
        try {
            const { name, email } = updateUserDto;
            if (name === undefined && email === undefined) {
                throw new BadRequestException("No fields to update");
            }

            const user = await this.userRepository.findById(id);
            if (!user) {
                throw new NotFoundException("User with this id not found");
            }

            if (email !== undefined && email !== user.email) {
                const existingUser = await this.userRepository.findByEmail(email);
                if (existingUser) {
                    throw new ConflictException("user with this email already exists");
                }
            }

            const updateData: Partial<User> = {
                ...(name !== undefined && { name }),
                ...(email !== undefined && { email }),
            };

            const updatedUser = await this.userRepository.update(id, updateData);
            if (!updatedUser) {
                throw new NotFoundException("user with id not found");
            }
            return {
                success: true,
                message: "user updated successfully",
                data: updatedUser
            };
        } catch (error) {
            if (error?.code === UNIQUE_VIOLATION) {
                throw new ConflictException("email already exists");
            }
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to update");
        }
    }

    //update using stored procedure
    async updateUserUsingSP(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
        try {
            const { name, email } = updateUserDto;
            if (name === undefined && email === undefined) {
                throw new BadRequestException("No fields to update");
            }

            const user = await this.userRepository.findById(id);
            if (!user) {
                throw new NotFoundException("User with this id not found");
            }

            if (email !== undefined && email !== user.email) {
                const existingUser = await this.userRepository.findByEmail(email);
                if (existingUser) {
                    throw new ConflictException("user with this email already exists");
                }
            }

            const updateData: Partial<User> = {
                ...(name !== undefined && { name }),
                ...(email !== undefined && { email }),
            };

            const updatedUser = await this.userRepository.updateViaSp(id, updateData);
            if (!updatedUser) {
                throw new NotFoundException("user with id not found");
            }
            return {
                success: true,
                message: "user updated successfully",
                data: updatedUser
            };
        } catch (error) {
            if (error?.code === UNIQUE_VIOLATION) {
                throw new ConflictException("email already exists");
            }
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException("failed to update");
        }
    }
}

