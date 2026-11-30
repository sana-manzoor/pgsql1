import { Type } from 'class-transformer';
import { IsDefined, IsEmail, IsNotEmpty, IsString, ValidateNested } from 'class-validator';

export class AddressDto {
    @IsNotEmpty()
    @IsString()
    street: string;

    @IsNotEmpty()
    @IsString()
    city: string;

    // no @Length(6, 6) on purpose: lets the DB reject a long pincode so we can test rollback
    @IsNotEmpty()
    @IsString()
    pincode: string;
}

export class CreateUserWithAddressDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsDefined()
    @ValidateNested()
    @Type(() => AddressDto)
    address: AddressDto;
}
