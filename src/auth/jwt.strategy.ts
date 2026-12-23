import { Injectable } from "@nestjs/common";
import {ExtractJwt, Strategy} from "passport-jwt";
import {PassportStrategy} from "@nestjs/passport";
import { UsersRepository } from "./users.repository";
import { JwtPayload } from "./jwt-payload.interface";
import { User } from "./user.entity";
import { UnauthorizedException } from "@nestjs/common";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  // Implement JWT strategy logic here
  constructor(private readonly UserRepository: UsersRepository,) {
    super({
        secretOrKey: 'topSecret51',
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    });
  }

  async validate(payload: JwtPayload) : Promise<User> {
    const { username } = payload;
    if (!username) {
      throw new UnauthorizedException("Invalid token");
    }

    const user = await this.UserRepository.findByUsername(username);
    if (!user) {
      throw new UnauthorizedException("Invalid token");
    }
    return user;
  }
}