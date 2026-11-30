import { User } from "../entities/User";

export interface UserRepository {
    findByEmail(correo: string): Promise<User | null>;
    create(user: User): Promise<number>;
}
