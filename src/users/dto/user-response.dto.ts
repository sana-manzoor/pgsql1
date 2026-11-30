import { User } from '../entity/user.entity';
import { BaseDto } from '../../common/dto/base.dto'

export class UserResponseDto extends BaseDto {
    data: User | User[];
}
