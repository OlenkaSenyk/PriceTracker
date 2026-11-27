import { Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'users', schema: 'auth', synchronize: false })
export class AuthUser {
  @PrimaryColumn('uuid')
  id: string;
}
